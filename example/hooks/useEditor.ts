import { useState, useCallback } from 'react';
import { ParsedFile } from '../types';
import { useAppContext } from '../contexts/AppContext';

/**
 * @file Hook personalizzato per gestire tutto lo stato e la logica relativi all'editor del progetto.
 * Questo hook centralizza la gestione dei file, la selezione, il contenuto dell'editor e la cronologia delle modifiche.
 * @module useEditor
 */

/**
 * Hook per la gestione dello stato dell'editor di progetto.
 * @returns Un oggetto contenente lo stato dell'editor e le funzioni per manipolarlo.
 */
export const useEditor = () => {
    const { t } = useAppContext();

    // Stato principale che contiene tutti i file del progetto analizzati.
    const [parsedFiles, setParsedFiles] = useState<ParsedFile[]>([]);
    
    // Il percorso del file attualmente aperto nell'editor di testo. `null` se nessun file è aperto.
    const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);

    // Un array di percorsi di file selezionati tramite checkbox. Usato come contesto per le azioni AI.
    const [selectedFilePaths, setSelectedFilePaths] = useState<string[]>([]);
    
    // Il contenuto testuale del file attualmente aperto nell'editor. Sincronizzato con `selectedFilePath`.
    const [editorContent, setEditorContent] = useState('');
    
    // Un flag booleano che indica se ci sono modifiche non salvate nell'editor.
    const [isEditorDirty, setIsEditorDirty] = useState(false);
    
    // Il nome del progetto, modificabile dall'utente.
    const [projectName, setProjectName] = useState('UPZ-Project');

    // Il contenuto grezzo originale inserito dall'utente, conservato per azioni come "Trova File".
    const [fullInputContent, setFullInputContent] = useState<string>('');
    
    // Un record che mappa il percorso di un file al suo contenuto *precedente*. Usato per la funzione "Annulla".
    const [fileHistory, setFileHistory] = useState<Record<string, string>>({});

    /**
     * Aggiorna il contenuto di un file specifico e, opzionalmente, salva il suo stato precedente nella cronologia.
     * @param {string} filePath - Il percorso del file da aggiornare.
     * @param {string} newContent - Il nuovo contenuto del file.
     * @param {string} [newHistoryContent] - Il contenuto da salvare nella cronologia (solitamente il contenuto prima della modifica).
     */
    const updateFileContent = useCallback((filePath: string, newContent: string, newHistoryContent?: string) => {
        setParsedFiles(current => {
            const oldFile = current.find(f => f.path === filePath);
            if (oldFile && newHistoryContent !== undefined) {
                 setFileHistory(prev => ({...prev, [filePath]: newHistoryContent }));
            }
            return current.map(f => (f.path === filePath ? { ...f, content: newContent } : f))
        });
    }, []);

    /**
     * Salva il contenuto corrente dell'editor nel file corrispondente.
     * @param {string} path - Il percorso del file da salvare.
     * @param {string} content - Il contenuto da salvare.
     */
    const handleSaveFile = useCallback((path: string, content: string) => {
        const oldFile = parsedFiles.find(f => f.path === path);
        if (oldFile && oldFile.content !== content) {
            updateFileContent(path, content, oldFile.content);
        }
        setIsEditorDirty(false);
    }, [parsedFiles, updateFileContent]);

    /**
     * Gestisce la selezione di un file da visualizzare nell'editor.
     * Chiede conferma se ci sono modifiche non salvate prima di cambiare file.
     * @param {string | null} path - Il percorso del file da selezionare, o `null` per deselezionare.
     */
    const handleFileSelect = useCallback((path: string | null) => {
        if (isEditorDirty && selectedFilePath && selectedFilePath !== path) {
            if (confirm(t('unsavedChanges'))) {
                const fileToSave = parsedFiles.find(f => f.path === selectedFilePath);
                if (fileToSave) {
                    handleSaveFile(fileToSave.path, editorContent);
                }
            }
        }
        setSelectedFilePath(path);
        const newFile = parsedFiles.find(f => f.path === path);
        setEditorContent(newFile?.content || '');
        setIsEditorDirty(false);
    }, [isEditorDirty, selectedFilePath, parsedFiles, editorContent, t, handleSaveFile]);

    /**
     * Annulla l'ultima modifica salvata per un file specifico, ripristinando il suo contenuto precedente dalla cronologia.
     * @param {string} filePath - Il percorso del file su cui annullare la modifica.
     */
    const handleUndo = useCallback((filePath: string) => {
        const previousContent = fileHistory[filePath];
        if (previousContent !== undefined) {
            updateFileContent(filePath, previousContent); // Non salvare una nuova cronologia qui
            if (filePath === selectedFilePath) {
                setEditorContent(previousContent);
            }
            // Rimuove la voce dalla cronologia dopo averla usata.
            setFileHistory(prev => {
                const newHistory = { ...prev };
                delete newHistory[filePath];
                return newHistory;
            });
        }
    }, [fileHistory, selectedFilePath, updateFileContent]);
    
    /**
     * Controlla se esiste una cronologia di modifiche per un dato file, abilitando il pulsante "Annulla".
     * @param {string} filePath - Il percorso del file da controllare.
     * @returns {boolean} `true` se è possibile annullare, altrimenti `false`.
     */
    const canUndo = useCallback((filePath: string): boolean => {
        return fileHistory[filePath] !== undefined;
    }, [fileHistory]);

    /**
     * Resetta completamente lo stato dell'editor, riportando l'app alla sua condizione iniziale.
     */
    const clearEditorState = useCallback(() => {
        setParsedFiles([]);
        setSelectedFilePath(null);
        setSelectedFilePaths([]);
        setEditorContent('');
        setIsEditorDirty(false);
        setProjectName('UPZ-Project');
        setFullInputContent('');
        setFileHistory({});
    }, []);

    return {
        // State
        parsedFiles,
        selectedFilePath,
        selectedFilePaths,
        editorContent,
        isEditorDirty,
        projectName,
        fullInputContent,
        
        // State Setters
        setParsedFiles,
        setSelectedFilePath,
        setSelectedFilePaths,
        setEditorContent,
        setIsEditorDirty,
        setProjectName,
        setFullInputContent,
        
        // Handlers
        handleFileSelect,
        handleSaveFile,
        clearEditorState,
        updateFileContent,
        handleUndo,
        canUndo,
    };
};
