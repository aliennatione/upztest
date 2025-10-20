import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ParsedFile, AIPromptConfig, Provider, EditablePrompt } from '../types';
import { LightBulbIcon, SparklesIcon, TestTubeIcon, FileIcon, DocstringIcon, ReviewIcon, SettingsIcon, SaveIcon } from './icons';
import { useAppContext } from '../contexts/AppContext';

interface AIActionPanelProps {
    parsedFiles: ParsedFile[];
    selectedFilePaths: string[];
    onSuggestName: () => Promise<void>;
    onFindFiles: () => Promise<void>;
    onGenerateTests: () => Promise<void>;
    onImproveReadme: () => Promise<void>;
    onRefactor: () => Promise<void>;
    onAddDocstrings: () => Promise<void>;
    onGenerateWiki: () => Promise<void>;
    onCodeReview: () => Promise<void>;
}

type LoadingState = keyof AIPromptConfig | null;

const ConfigurableActionButton: React.FC<{
    action: NonNullable<LoadingState>;
    icon: React.ReactNode;
    label: string;
    tooltip: string;
    onClick: () => void;
    disabled?: boolean;
    isLoading: boolean;
    loadingText: string;
}> = ({ action, icon, label, tooltip, onClick, disabled = false, isLoading, loadingText }) => {
    const { t, aiConfig, modelsByProvider, handlePromptChange, handleProviderChange, handleModelChange, handleTogglePrompt } = useAppContext();
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const popoverRef = useRef<HTMLDivElement>(null);

    const promptConfig = aiConfig[action];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setIsConfigOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const buttonClasses = `
        flex items-center justify-center p-2 text-left w-full
        bg-tertiary dark:bg-dark-tertiary rounded-lg transition-colors
        hover:bg-border-color dark:hover:bg-dark-border-color
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isLoading ? 'bg-accent/10 dark:bg-dark-accent/10 animate-pulse' : ''}
    `;

    return (
        <div className="relative col-span-1">
            <div className={buttonClasses}>
                 <button
                    onClick={onClick}
                    disabled={disabled || isLoading}
                    className="flex-grow flex items-center gap-3"
                    title={disabled ? tooltip : t('tooltips.base') + tooltip}
                >
                    {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-accent dark:border-dark-accent"></div> : icon}
                    <span className="text-sm font-semibold">{isLoading ? loadingText : label}</span>
                </button>
                 <button 
                    onClick={() => setIsConfigOpen(prev => !prev)} 
                    disabled={isLoading}
                    className="p-2 -mr-1 rounded-full hover:bg-border-color/50 dark:hover:bg-dark-border-color/50"
                    title={`Configure ${label}`}
                >
                    <SettingsIcon className="w-4 h-4 text-secondary-text" />
                </button>
            </div>

            {isConfigOpen && (
                <div ref={popoverRef} className="absolute z-10 mt-2 w-72 rounded-lg shadow-lg bg-secondary dark:bg-dark-secondary border border-border-color dark:border-dark-border-color p-4 space-y-3 right-0">
                    <div className="flex items-center justify-between">
                        <h4 className="font-bold">{label}</h4>
                         <div onClick={(e) => { e.stopPropagation(); handleTogglePrompt(action); }} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors cursor-pointer ${promptConfig.enabled ? 'bg-accent' : 'bg-gray-400 dark:bg-gray-600'}`}>
                            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${promptConfig.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </div>
                    </div>
                    <p className="text-xs text-secondary-text">{promptConfig.description}</p>
                     <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs font-medium">{t('promptEditor.provider')}</label>
                            <select value={promptConfig.provider} onChange={(e) => handleProviderChange(action, e.target.value as Provider)} disabled={!promptConfig.enabled} className="w-full text-xs bg-primary dark:bg-dark-primary border border-border-color dark:border-dark-border-color rounded-md px-2 py-1.5 focus:ring-accent focus:border-accent disabled:opacity-50">
                                <option value="google">Google</option>
                                <option value="openrouter">OpenRouter</option>
                                <option value="groq">Groq</option>
                                <option value="together">Together.ai</option>
                                <option value="perplexity">Perplexity</option>
                                <option value="cohere">Cohere</option>
                            </select>
                        </div>
                         <div>
                            <label className="text-xs font-medium">{t('promptEditor.model')}</label>
                            <select value={promptConfig.model} onChange={(e) => handleModelChange(action, e.target.value)} disabled={!promptConfig.enabled || (modelsByProvider[promptConfig.provider] || []).length === 0} className="w-full text-xs bg-primary dark:bg-dark-primary border border-border-color dark:border-dark-border-color rounded-md px-2 py-1.5 focus:ring-accent focus:border-accent disabled:opacity-50">
                                {(modelsByProvider[promptConfig.provider] || []).length > 0 ? ((modelsByProvider[promptConfig.provider] || []).map(m => <option key={m} value={m}>{m}</option>)) : (<option value="">{t('promptEditor.noModelFound')}</option>)}
                            </select>
                        </div>
                    </div>
                     <textarea value={promptConfig.content} onChange={(e) => handlePromptChange(action, e.target.value)} className="w-full h-32 bg-primary dark:bg-dark-primary border border-border-color dark:border-dark-border-color rounded-lg p-2 text-xs font-mono focus:ring-accent focus:border-accent" disabled={!promptConfig.enabled} />
                </div>
            )}
        </div>
    );
};


export const AIActionPanel: React.FC<AIActionPanelProps> = ({
    parsedFiles,
    selectedFilePaths,
    onSuggestName,
    onFindFiles,
    onGenerateTests,
    onImproveReadme,
    onRefactor,
    onAddDocstrings,
    onGenerateWiki,
    onCodeReview
}) => {
    const [loading, setLoading] = useState<LoadingState>(null);
    const { t, aiConfig } = useAppContext();

    const loadingMessages: Record<NonNullable<LoadingState>, string> = {
        projectNameSuggester: t('loading.name'),
        fileFinder: t('loading.files'),
        readmeGenerator: t('loading.readme'),
        codeRefactorer: t('loading.refactor'),
        testGenerator: t('loading.tests'),
        docstringGenerator: t('loading.docstrings'),
        wikiGenerator: t('loading.wiki'),
        codeReviewer: t('loading.review'),
        projectOverview: 'Processing...',
        docExtractor: 'Processing...',
        architect: 'Processing...',
        architectFinalizer: 'Processing...',
        translator: 'Processing...',
        commitMessageGenerator: t('loading.commit'),
    };
    
    const handleAction = async (action: NonNullable<LoadingState>, task: () => Promise<any>) => {
        setLoading(action);
        try {
            await task();
        } catch (e) {
            alert(t('aiActionFailed', e instanceof Error ? e.message : 'Unknown error'));
        } finally {
            setLoading(null);
        }
    };
    
    const contextInfo = useMemo(() => {
        const selectedCount = selectedFilePaths.length;
        if (selectedCount === 0) return { selectionType: 'none', count: 0, file: null };

        const selectedFiles = parsedFiles.filter(f => selectedFilePaths.includes(f.path));
        const firstFile = selectedFiles[0];

        if (selectedCount === 1) {
            const isReadme = firstFile.path.toLowerCase() === 'readme.md';
            const isCode = !isReadme && !!firstFile.path.match(/\.(js|ts|jsx|tsx|py|html|css|json|go|rb|php|java|c|cpp|cs|sh|rs)$/i);
            return {
                selectionType: isReadme ? 'readme' : isCode ? 'code' : 'other',
                count: 1,
                file: firstFile,
            };
        }
        
        return { selectionType: 'multiple', count: selectedCount, file: null };
    }, [selectedFilePaths, parsedFiles]);

    return (
        <div className="w-full h-full bg-secondary dark:bg-dark-secondary p-4 rounded-lg border border-border-color dark:border-dark-border-color flex flex-col">
            <h3 className="font-bold text-lg text-center mb-2 flex-shrink-0">{t('aiAssistant')}</h3>
            <div className="text-center text-xs text-secondary-text mb-4 p-2 bg-tertiary dark:bg-dark-tertiary rounded-md">
                {contextInfo.count > 0 
                    ? t('aiActionPanel.contextSelected', contextInfo.count)
                    : t('aiActionPanel.contextNone')
                }
            </div>

            <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                <div className="grid grid-cols-1 gap-2">
                    {/* Project-level actions */}
                    <ConfigurableActionButton
                        action="projectNameSuggester"
                        icon={<LightBulbIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('suggestName')}
                        tooltip={t('tooltips.suggestName')}
                        onClick={() => handleAction('projectNameSuggester', onSuggestName)}
                        disabled={!aiConfig.projectNameSuggester.enabled || loading !== null}
                        isLoading={loading === 'projectNameSuggester'}
                        loadingText={loadingMessages.projectNameSuggester}
                    />
                    <ConfigurableActionButton
                        action="fileFinder"
                        icon={<FileIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('findFiles')}
                        tooltip={t('tooltips.findFiles')}
                        onClick={() => handleAction('fileFinder', onFindFiles)}
                        disabled={!aiConfig.fileFinder.enabled || loading !== null}
                        isLoading={loading === 'fileFinder'}
                        loadingText={loadingMessages.fileFinder}
                    />
                     <ConfigurableActionButton
                        action="wikiGenerator"
                        icon={<SparklesIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('generateWiki')}
                        tooltip={!aiConfig.wikiGenerator.enabled ? t('tooltips.disabled') : t('tooltips.generateWiki')}
                        onClick={() => handleAction('wikiGenerator', onGenerateWiki)}
                        disabled={!aiConfig.wikiGenerator.enabled || loading !== null}
                        isLoading={loading === 'wikiGenerator'}
                        loadingText={loadingMessages.wikiGenerator}
                    />
                    {/* Single-file actions */}
                    <ConfigurableActionButton
                        action="readmeGenerator"
                        icon={<SparklesIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('improveReadme')}
                        tooltip={contextInfo.selectionType !== 'readme' ? t('tooltips.improveReadme_disabled') : t('tooltips.improveReadme')}
                        onClick={() => handleAction('readmeGenerator', onImproveReadme)}
                        disabled={contextInfo.selectionType !== 'readme' || !aiConfig.readmeGenerator.enabled || loading !== null}
                        isLoading={loading === 'readmeGenerator'}
                        loadingText={loadingMessages.readmeGenerator}
                    />
                    <ConfigurableActionButton
                        action="codeRefactorer"
                        icon={<SparklesIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('refactorCode')}
                        tooltip={contextInfo.selectionType !== 'code' ? t('tooltips.refactorCode_disabled') : t('tooltips.refactorCode')}
                        onClick={() => handleAction('codeRefactorer', onRefactor)}
                        disabled={contextInfo.selectionType !== 'code' || !aiConfig.codeRefactorer.enabled || loading !== null}
                        isLoading={loading === 'codeRefactorer'}
                        loadingText={loadingMessages.codeRefactorer}
                    />
                     <ConfigurableActionButton
                        action="docstringGenerator"
                        icon={<DocstringIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('addDocstrings')}
                        tooltip={contextInfo.selectionType !== 'code' ? t('tooltips.addDocstrings_disabled') : t('tooltips.addDocstrings')}
                        onClick={() => handleAction('docstringGenerator', onAddDocstrings)}
                        disabled={contextInfo.selectionType !== 'code' || !aiConfig.docstringGenerator.enabled || loading !== null}
                        isLoading={loading === 'docstringGenerator'}
                        loadingText={loadingMessages.docstringGenerator}
                    />
                    <ConfigurableActionButton
                        action="testGenerator"
                        icon={<TestTubeIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('writeTests')}
                        tooltip={contextInfo.selectionType !== 'code' ? t('tooltips.writeTests_disabled') : t('tooltips.writeTests')}
                        onClick={() => handleAction('testGenerator', onGenerateTests)}
                        disabled={contextInfo.selectionType !== 'code' || !aiConfig.testGenerator.enabled || loading !== null}
                        isLoading={loading === 'testGenerator'}
                        loadingText={loadingMessages.testGenerator}
                    />
                    <ConfigurableActionButton
                        action="codeReviewer"
                        icon={<ReviewIcon className="h-5 w-5 text-accent dark:text-dark-accent" />}
                        label={t('codeReview')}
                        tooltip={contextInfo.selectionType !== 'code' ? t('tooltips.codeReview_disabled') : t('tooltips.codeReview')}
                        onClick={() => handleAction('codeReviewer', onCodeReview)}
                        disabled={contextInfo.selectionType !== 'code' || !aiConfig.codeReviewer.enabled || loading !== null}
                        isLoading={loading === 'codeReviewer'}
                        loadingText={loadingMessages.codeReviewer}
                    />
                </div>
            </div>
        </div>
    );
};
