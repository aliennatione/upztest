
import React, { useState, useCallback, useEffect } from 'react';

// Hooks
import { useAppContext } from './contexts/AppContext';
import { useEditor } from './hooks/useEditor';
import { useModals } from './hooks/useModals';
import { useAIActions } from './hooks/useAIActions';

// Components
import { InputView } from './components/InputView';
import { EditorView } from './components/EditorView';
import { SettingsView } from './components/SettingsView';
import { ProjectChatModal } from './components/ProjectChatModal';
import { PromptChatModal } from './components/PromptChatModal';
import { CodeReviewModal } from './components/CodeReviewModal';
import { UserGuideModal } from './components/UserGuideModal';
import { GitHubExportModal } from './components/GitHubExportModal';
import { LogoIcon, SettingsIcon, MoonIcon, SunIcon, QuestionMarkIcon } from './components/icons';

// Services
import { processInputFiles, expandProjectIdea, processAndParse, suggestProjectName, parseWithRegex } from './services/projectParser';
import { generateReadme } from './services/documentationService';


// Types
import { FileUploadRequest, InputMode, ChatMessage, ParsedFile } from './types';

function App() {
    const { appSettings, aiConfig, isLoadingSettings, t } = useAppContext();
    const editor = useEditor();
    const modals = useModals();
    const actions = useAIActions({ appSettings, aiConfig, editor, modals });

    const [view, setView] = useState<'input' | 'editor'>('input');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');
    const [pastedText, setPastedText] = useState('');
    const [inputMode, setInputMode] = useState<InputMode>('upload');
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [projectChatMessages, setProjectChatMessages] = useState<ChatMessage[]>([]);

    useEffect(() => {
        const savedTheme = localStorage.getItem('upz-theme') as 'light' | 'dark' | null;
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        setTheme(initialTheme);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('upz-theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

    const setupEditorWithFiles = useCallback(async (files: ParsedFile[], fullContent: string, currentStep: number, totalSteps: number) => {
        let step = currentStep;
        editor.setParsedFiles(files);
        
        if (aiConfig.readmeGenerator.enabled && !files.some(f => f.path.toLowerCase() === 'readme.md')) {
            setLoadingMessage(t('processingMessageReadme', step, totalSteps));
            const projectName = await suggestProjectName(appSettings, aiConfig.projectNameSuggester, fullContent);
            editor.setProjectName(projectName);
            const readmeContent = await generateReadme(appSettings, aiConfig.readmeGenerator, projectName, fullContent, ''); // Notes are parsed inside
            editor.setParsedFiles(prev => [...prev, { path: 'README.md', content: readmeContent }]);
        } else if (!files.some(f => f.path.toLowerCase() === 'readme.md')) {
            const projectName = await suggestProjectName(appSettings, aiConfig.projectNameSuggester, fullContent);
            editor.setProjectName(projectName);
        }
        
        const firstFile = files.length > 0 ? files[0].path : null;
        editor.handleFileSelect(firstFile);
        editor.setSelectedFilePaths(files.map(f => f.path));
        setView('editor');
    }, [aiConfig, appSettings, editor, t]);

    const handleProcessInput = useCallback(async (input: string | FileUploadRequest[]) => {
        setIsLoading(true);
        setError(null);
        editor.clearEditorState();
        let fullContent = '';
        let totalSteps = 2;
        let currentStep = 1;

        try {
            if (typeof input === 'string') {
                if (aiConfig.projectOverview.enabled) {
                    totalSteps++;
                    setLoadingMessage(t('processingMessageExpand', currentStep, totalSteps));
                    fullContent = await expandProjectIdea(appSettings, aiConfig.projectOverview, input);
                    currentStep++;
                } else {
                    fullContent = input;
                }
            } else {
                setLoadingMessage(t('processingMessage1', currentStep, totalSteps));
                fullContent = await processInputFiles(input);
            }

            editor.setFullInputContent(fullContent);
            
            setLoadingMessage(t('processingMessageParse', currentStep, totalSteps));
            const { files } = await processAndParse(appSettings, fullContent, aiConfig);
            currentStep++;

            await setupEditorWithFiles(files, fullContent, currentStep, totalSteps);

        } catch (e: any) {
            setError(e.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [appSettings, aiConfig, editor, t, setupEditorWithFiles]);

    const handleStartOver = () => {
        setView('input');
        editor.clearEditorState();
        setError(null);
        setProjectChatMessages([]);
    };
    
    const handleOpenSettings = () => {
        setIsSettingsModalOpen(true);
    };

    const handleStartScaffoldingChat = () => {
        setProjectChatMessages([]);
        modals.openProjectChat();
    };

    const handleProjectChatComplete = useCallback(async (generatedText: string) => {
        modals.closeProjectChat();
        setIsLoading(true);
        setError(null);
        editor.clearEditorState();
        let totalSteps = 2;
        let currentStep = 1;

        try {
            editor.setFullInputContent(generatedText);
            setLoadingMessage(t('processingMessageParse', currentStep, totalSteps));
            
            // L'output del finalizzatore dell'architetto è concepito per essere definitivo.
            // Lo analizziamo direttamente con regex e saltiamo i passaggi di parsing AI secondari
            // (come fileFinder e docExtractor all'interno di processAndParse) per evitare
            // un'interpretazione errata dell'output già strutturato.
            const files = parseWithRegex(generatedText);

            currentStep++;
            await setupEditorWithFiles(files, generatedText, currentStep, totalSteps);
        } catch (e: any) {
            setError(e.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [modals, editor, setupEditorWithFiles, t]);


    if (isLoadingSettings) {
        return (
            <div className="w-full h-screen flex flex-col items-center justify-center bg-primary dark:bg-dark-primary text-primary-text dark:text-dark-primary-text">
                <LogoIcon />
                <p className="mt-4">{t('loaderMessage')}</p>
            </div>
        );
    }
    
    return (
        <div className="w-full min-h-screen bg-primary dark:bg-dark-primary text-primary-text dark:text-dark-primary-text font-sans flex flex-col">
            <header className="flex-shrink-0 w-full p-4 flex justify-between items-center border-b border-border-color dark:border-dark-border-color">
                <div className="flex items-center gap-4">
                    <LogoIcon className="w-12 h-12 text-sm" />
                    <div>
                        <h1 className="text-xl font-bold">UPZ.AI</h1>
                        <p className="text-xs text-secondary-text">{t('headerSubtitle')}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={modals.openUserGuide} title={t('openUserGuide')} className="p-2 rounded-full hover:bg-tertiary dark:hover:bg-dark-tertiary transition-colors"><QuestionMarkIcon /></button>
                    <button onClick={toggleTheme} title={t('toggleTheme')} className="p-2 rounded-full hover:bg-tertiary dark:hover:bg-dark-tertiary transition-colors">{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</button>
                    <button onClick={handleOpenSettings} title={t('openSettings')} className="p-2 rounded-full hover:bg-tertiary dark:hover:bg-dark-tertiary transition-colors"><SettingsIcon /></button>
                </div>
            </header>

            <main className="flex-grow w-full max-w-7xl mx-auto p-4 md:p-8 flex flex-col">
                {error && (
                    <div className="bg-danger-bg text-danger dark:bg-dark-danger-bg dark:text-dark-danger p-4 rounded-lg mb-4 flex justify-between items-center">
                        <p><strong>{t('errorOccurred')}</strong> {error}</p>
                        <button onClick={() => setError(null)} className="font-bold hover:underline">{t('tryAgain')}</button>
                    </div>
                )}
                {isLoading ? (
                     <div className="w-full flex-grow flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-accent dark:border-dark-accent mb-4"></div>
                        <p className="text-lg font-semibold">{loadingMessage}</p>
                     </div>
                ) : view === 'input' ? (
                    <InputView
                        onProcessInput={handleProcessInput}
                        onStartScaffoldingChat={handleStartScaffoldingChat}
                        pastedText={pastedText}
                        setPastedText={setPastedText}
                        inputMode={inputMode}
                        setInputMode={setInputMode}
                    />
                ) : (
                    <EditorView
                        projectName={editor.projectName}
                        setProjectName={editor.setProjectName}
                        parsedFiles={editor.parsedFiles}
                        setParsedFiles={editor.setParsedFiles}
                        selectedFilePath={editor.selectedFilePath}
                        onFileSelect={editor.handleFileSelect}
                        selectedFilePaths={editor.selectedFilePaths}
                        setSelectedFilePaths={editor.setSelectedFilePaths}
                        onUndo={editor.handleUndo}
                        canUndo={editor.canUndo}
                        onStartOver={handleStartOver}
                        onSuggestName={actions.handleSuggestName}
                        onFindFiles={actions.handleFindFiles}
                        onGenerateTests={actions.handleGenerateTests}
                        onImproveReadme={actions.handleImproveReadme}
                        onRefactorRequest={actions.handleRefactorRequest}
                        onAddDocstrings={actions.handleAddDocstrings}
                        onGenerateWiki={actions.handleGenerateWiki}
                        onCodeReviewRequest={actions.handleCodeReviewRequest}
                        onGitHubExportRequest={modals.openGitHubExport}
                        suggestions={actions.suggestions}
                        setSuggestions={actions.setSuggestions}
                        isSuggestionModalOpen={modals.isSuggestionModalOpen}
                        setIsSuggestionModalOpen={modals.setIsSuggestionModalOpen}
                        editorContent={editor.editorContent}
                        setEditorContent={editor.setEditorContent}
                        isEditorDirty={editor.isEditorDirty}
                        setIsEditorDirty={editor.setIsEditorDirty}
                        diffData={actions.diffData}
                        onAcceptDiff={actions.handleAcceptDiff}
                        onRejectDiff={actions.handleRejectDiff}
                    />
                )}
            </main>
            
            <footer className="w-full text-center p-4 text-xs text-secondary-text border-t border-border-color dark:border-dark-border-color">
                {t('footerText')}
            </footer>
            
            {/* Modals */}
            <SettingsView
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
                translating={actions.translating}
                onTranslate={actions.handleTranslate}
                onImprovePromptRequest={actions.handleImprovePromptRequest}
            />
            <ProjectChatModal
                isOpen={modals.isProjectChatOpen}
                onClose={modals.closeProjectChat}
                onComplete={handleProjectChatComplete}
                messages={projectChatMessages}
                setMessages={setProjectChatMessages}
            />
            <PromptChatModal
                isOpen={modals.isPromptChatOpen}
                onClose={modals.closePromptChat}
                promptToImprove={actions.promptToImprove}
                onSavePrompt={actions.handleSaveImprovedPrompt}
            />
            <CodeReviewModal
                isOpen={modals.isCodeReviewModalOpen}
                onClose={modals.closeCodeReview}
                filePath={actions.fileForReviewPath}
                reviewContent={actions.codeReviewContent}
            />
            <UserGuideModal
                isOpen={modals.isUserGuideOpen}
                onClose={modals.closeUserGuide}
            />
            <GitHubExportModal
                isOpen={modals.isGitHubExportModalOpen}
                onClose={modals.closeGitHubExport}
                projectName={editor.projectName}
                parsedFiles={editor.parsedFiles}
            />
        </div>
    );
}

export default App;
