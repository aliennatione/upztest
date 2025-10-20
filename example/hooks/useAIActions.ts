import { useState } from 'react';
import { AppSettings, AIPromptConfig, AISuggestion, EditablePrompt, ParsedFile } from '../types';

import { suggestProjectName, processAndParse, parseWithRegex } from '../services/projectParser';
import { generateWiki } from '../services/wikiGenerationService';
import { translateText } from '../services/translationService';
import { addDocstringsToFile } from '../services/docstringService';
import { generateTestsForFile } from '../services/testGenerationService';
import { refactorCode } from '../services/codeRefactorService';
import { reviewCode } from '../services/codeReviewService';
import { generateReadme } from '../services/documentationService';
import { useEditor } from './useEditor';
import { useModals } from './useModals';
import { useAppContext } from '../contexts/AppContext';

/**
 * @file Hook personalizzato che centralizza la logica per tutte le azioni AI on-demand.
 * Questo hook funge da ponte tra l'interfaccia utente (es. `AIActionPanel`), lo stato dell'editor (`useEditor`),
 * e i servizi AI (`services/*`).
 * @module useAIActions
 */


/**
 * Dati necessari per visualizzare le differenze (diff) di un file.
 * @interface DiffData
 */
interface DiffData {
    path: string;
    original: string;
    modified: string;
}

/**
 * Props per l'hook `useAIActions`.
 * @interface UseAIActionsProps
 */
interface UseAIActionsProps {
    appSettings: AppSettings;
    aiConfig: AIPromptConfig;
    editor: ReturnType<typeof useEditor>;
    modals: ReturnType<typeof useModals>;
}

/**
 * Hook per la gestione di tutte le azioni AI disponibili nell'editor.
 * @param {UseAIActionsProps} props - Le dipendenze necessarie per l'hook.
 * @returns Un oggetto contenente lo stato relativo alle azioni AI e le funzioni per attivarle.
 */
export const useAIActions = ({ appSettings, aiConfig, editor, modals }: UseAIActionsProps) => {
    const { t } = useAppContext();
    const {
        projectName,
        setProjectName,
        fullInputContent,
        parsedFiles,
        setParsedFiles,
        selectedFilePaths,
        handleFileSelect,
        updateFileContent,
    } = editor;

    // Stato per i suggerimenti di nuovi file generati dall'AI.
    const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
    // Stato per visualizzare le differenze tra il file originale e quello modificato dall'AI.
    const [diffData, setDiffData] = useState<DiffData | null>(null);
    // Stato per indicare quale prompt è attualmente in fase di traduzione.
    const [translating, setTranslating] = useState<keyof AIPromptConfig | null>(null);
    // Stato per tenere traccia del prompt che l'utente sta migliorando nella chat.
    const [promptToImprove, setPromptToImprove] = useState<EditablePrompt | null>(null);
    // Stato per il contenuto della revisione del codice generata dall'AI.
    const [codeReviewContent, setCodeReviewContent] = useState('');
    // Stato per il percorso del file attualmente in revisione.
    const [fileForReviewPath, setFileForReviewPath] = useState<string | null>(null);

    /**
     * Combina il contenuto dei file selezionati (o di tutti i file se nessuno è selezionato)
     * in una singola stringa per fornirla come contesto all'AI.
     * @returns {string} Il contenuto combinato.
     * @private
     */
    const getCombinedContext = (): string => {
        const relevantFiles = selectedFilePaths.length > 0
            ? parsedFiles.filter(f => selectedFilePaths.includes(f.path))
            : parsedFiles;

        return relevantFiles
            .map(f => `### \`${f.path}\`\n\`\`\`\n${f.content}\n\`\`\``)
            .join('\n---\n');
    };

    /** Azione AI: Suggerisce un nuovo nome per il progetto. */
    const handleSuggestName = async () => {
        const context = getCombinedContext() || fullInputContent;
        const newName = await suggestProjectName(appSettings, aiConfig.projectNameSuggester, context);
        setProjectName(newName);
    };

    /** Azione AI: Cerca file aggiuntivi nell'input originale. */
    const handleFindFiles = async () => {
        const { files: additionalFiles } = await processAndParse(appSettings, fullInputContent, { ...aiConfig, docExtractor: { ...aiConfig.docExtractor, enabled: false }, fileFinder: { ...aiConfig.fileFinder, enabled: true } });
        const newSuggestions = additionalFiles
            .filter(file => !parsedFiles.some(pf => pf.path === file.path))
            .map((file, index) => ({ ...file, id: `${file.path}-${index}`, type: 'file', accepted: true } as AISuggestion));
        
        if (newSuggestions.length > 0) {
            setSuggestions(newSuggestions);
            modals.openSuggestion();
        } else {
            alert(t('noNewFilesFound'));
        }
    };

    /** Azione AI: Genera una wiki di documentazione. */
    const handleGenerateWiki = async () => {
        const context = getCombinedContext() || fullInputContent;
        const wikiContent = await generateWiki(appSettings, aiConfig.wikiGenerator, projectName, context);
        const newWikiFiles = parseWithRegex(wikiContent);
        const newSuggestions = newWikiFiles
            .filter(file => !parsedFiles.some(pf => pf.path === file.path))
            .map((file, index) => ({ ...file, id: `wiki-${file.path}-${index}`, type: 'file', accepted: true } as AISuggestion));
        
        if (newSuggestions.length > 0) {
            setSuggestions(newSuggestions);
            modals.openSuggestion();
        } else {
            alert(t('noNewFilesFound'));
        }
    };

    /** Azione AI: Genera test per il file selezionato. */
    const handleGenerateTests = async () => {
        if (selectedFilePaths.length !== 1) return;
        const sourceFile = parsedFiles.find(f => f.path === selectedFilePaths[0]);
        if (!sourceFile) return;

        const testFile = await generateTestsForFile(appSettings, aiConfig.testGenerator, sourceFile);
        if (testFile) {
            setParsedFiles(prev => [...prev, testFile]);
            handleFileSelect(testFile.path);
        }
    };

    /** Azione AI: Migliora il file README.md. */
    const handleImproveReadme = async () => {
        if (selectedFilePaths.length !== 1) return;
        const readmeFile = parsedFiles.find(f => f.path === selectedFilePaths[0]);
        if (!readmeFile) {
            alert(t('noReadmeFound'));
            return;
        }
        const originalContent = readmeFile.content;
        const { documentationNotes } = await processAndParse(appSettings, fullInputContent, { ...aiConfig, readmeGenerator: { ...aiConfig.readmeGenerator, enabled: false } });
        const newContent = await generateReadme(appSettings, aiConfig.readmeGenerator, projectName, getCombinedContext() || fullInputContent, documentationNotes);
        setDiffData({ path: readmeFile.path, original: originalContent, modified: newContent });
        handleFileSelect(readmeFile.path);
    };
    
    /**
     * Gestore generico per le azioni AI che modificano un singolo file.
     * Mostra una vista diff con le modifiche proposte.
     * @param aiServiceCall La funzione di servizio AI da chiamare (es. `refactorCode`).
     * @param promptConfig La configurazione del prompt per l'azione.
     * @private
     */
    const applySingleFileModification = async (
        aiServiceCall: (settings: AppSettings, promptConfig: EditablePrompt, code: string) => Promise<string>,
        promptConfig: EditablePrompt
    ) => {
        if (selectedFilePaths.length !== 1) return;
        const sourceFile = parsedFiles.find(f => f.path === selectedFilePaths[0]);
        if (!sourceFile) return;

        const originalContent = sourceFile.content;
        const newContent = await aiServiceCall(appSettings, promptConfig, originalContent);
        setDiffData({ path: sourceFile.path, original: originalContent, modified: newContent });
        handleFileSelect(sourceFile.path);
    };

    /** Azione AI: Esegue il refactoring del codice. */
    const handleRefactorRequest = () => applySingleFileModification(refactorCode, aiConfig.codeRefactorer);
    
    /** Azione AI: Aggiunge docstring al codice. */
    const handleAddDocstrings = () => applySingleFileModification(addDocstringsToFile, aiConfig.docstringGenerator);

    /** Azione AI: Esegue una revisione del codice. */
    const handleCodeReviewRequest = async () => {
        if (selectedFilePaths.length !== 1) return;
        const sourceFile = parsedFiles.find(f => f.path === selectedFilePaths[0]);
        if (!sourceFile) return;
        
        const reviewContent = await reviewCode(appSettings, aiConfig.codeReviewer, sourceFile.content);
        setCodeReviewContent(reviewContent);
        setFileForReviewPath(sourceFile.path);
        modals.openCodeReview();
    };
    
    /** Gestisce la traduzione di un prompt nelle impostazioni. */
    const handleTranslate = async (promptType: keyof AIPromptConfig, targetLanguage: 'Italian' | 'English') => {
        setTranslating(promptType);
        try {
            const promptToTranslate = aiConfig[promptType].content;
            const translated = await translateText(appSettings, aiConfig.translator, promptToTranslate, targetLanguage);
            modals.handlePromptChange(promptType, translated);
        } catch (e) {
            alert(t('promptEditor.translationFailed'));
        } finally {
            setTranslating(null);
        }
    };
    
    /** Apre la chat per migliorare un prompt specifico. */
    const handleImprovePromptRequest = (promptId: keyof AIPromptConfig) => {
        setPromptToImprove(aiConfig[promptId]);
        modals.openPromptChat();
    };

    /** Salva il prompt migliorato dalla chat. */
    const handleSaveImprovedPrompt = (id: keyof AIPromptConfig, newContent: string) => {
        modals.handlePromptChange(id, newContent);
        modals.closePromptChat();
        setPromptToImprove(null);
    };

    /** Accetta le modifiche dalla vista diff e le applica al file. */
    const handleAcceptDiff = (path: string, content: string) => {
        const originalContent = parsedFiles.find(f => f.path === path)?.content;
        updateFileContent(path, content, originalContent);
        setDiffData(null);
    };
    
    /** Rifiuta le modifiche dalla vista diff. */
    const handleRejectDiff = () => setDiffData(null);

    return {
        // State
        suggestions,
        diffData,
        translating,
        promptToImprove,
        codeReviewContent,
        fileForReviewPath,

        // State Setters (esposti per la modale dei suggerimenti)
        setSuggestions,

        // Handlers per le azioni AI
        handleSuggestName,
        handleFindFiles,
        handleGenerateWiki,
        handleGenerateTests,
        handleImproveReadme,
        handleRefactorRequest,
        handleAddDocstrings,
        handleCodeReviewRequest,
        
        // Handlers per la gestione dei prompt
        handleTranslate,
        handleImprovePromptRequest,
        handleSaveImprovedPrompt,

        // Handlers per la vista diff
        handleAcceptDiff,
        handleRejectDiff,
    };
};
