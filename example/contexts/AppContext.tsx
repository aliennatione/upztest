import React, { createContext, useState, useEffect, useCallback, useContext, ReactNode, useMemo } from 'react';
// FIX: Import EditablePrompt type to resolve TypeScript error.
import { AppSettings, AIPromptConfig, Provider, Preset, EditablePrompt } from '../types';
import { listModels } from '../services/aiClient';
import { promptsConfig, presets } from '../services/prompts';
import { getTranslations, Language } from '../services/i18n';

/**
 * @file Fornisce un Context React per la gestione dello stato globale dell'applicazione.
 * Questo include le impostazioni dell'utente, la configurazione dell'AI e i dati correlati.
 * @module AppContext
 */

/**
 * @interface AppContextType
 * Definisce la forma dello stato e delle funzioni di callback fornite dal AppContext.
 */
interface AppContextType {
    appSettings: AppSettings;
    aiConfig: AIPromptConfig;
    modelsByProvider: Record<Provider, string[]>;
    isLoadingSettings: boolean;
    selectedPreset: Preset['name'] | null;
    presets: Preset[];
    t: (key: string, ...args: any[]) => string;
    handleSaveSettings: (newSettings: AppSettings) => void;
    handleSelectPreset: (preset: Preset) => void;
    handlePromptChange: (id: keyof AIPromptConfig, newContent: string) => void;
    handleTogglePrompt: (id: keyof AIPromptConfig) => void;
    handleProviderChange: (id: keyof AIPromptConfig, provider: Provider) => void;
    handleModelChange: (id: keyof AIPromptConfig, model: string) => void;
}

/**
 * Context per lo stato globale dell'applicazione.
 * @type {React.Context<AppContextType | undefined>}
 */
const AppContext = createContext<AppContextType | undefined>(undefined);

const initialSettings: AppSettings = {
    googleApiKey: '',
    openRouterApiKey: '',
    groqApiKey: '',
    togetherApiKey: '',
    perplexityApiKey: '',
    cohereApiKey: '',
    githubPat: '',
    defaultProvider: 'google',
    defaultModel: 'gemini-2.5-flash',
    promptImprovementProvider: 'google',
    promptImprovementModel: 'gemini-2.5-flash',
    architectProvider: 'google',
    architectModel: 'gemini-2.5-flash',
    globalLanguage: 'it',
};

/**
 * Il provider del context che incapsula tutta la logica di stato per le impostazioni e la configurazione dell'AI.
 * @param {object} props - Le props del componente React.
 * @param {ReactNode} props.children - I componenti figli che avranno accesso a questo context.
 * @returns {JSX.Element}
 */
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isLoadingSettings, setIsLoadingSettings] = useState(true);
    const [appSettings, setAppSettings] = useState<AppSettings>(initialSettings);
    const [configBaseSettings, setConfigBaseSettings] = useState<AppSettings | null>(null);
    
    const [modelsByProvider, setModelsByProvider] = useState<Record<Provider, string[]>>({
        google: ['gemini-2.5-flash'],
        openrouter: [],
        groq: [],
        together: [],
        perplexity: [],
        cohere: [],
    });
    
    const [aiConfig, setAiConfig] = useState<AIPromptConfig>(promptsConfig(getTranslations(initialSettings.globalLanguage)));
    const [selectedPreset, setSelectedPreset] = useState<Preset['name'] | null>(null);

    const translations = useMemo(() => getTranslations(appSettings.globalLanguage), [appSettings.globalLanguage]);

    const t = useCallback((key: string, ...args: any[]): string => {
        const keyParts = key.split('.');
        let template = translations as any;
        for (const part of keyParts) {
            if (template === undefined) return key;
            template = template[part];
        }
        if (typeof template === 'function') {
            return template(...args);
        }
        return template || key;
    }, [translations]);

    // Carica le impostazioni iniziali e la configurazione AI
    useEffect(() => {
        setIsLoadingSettings(true);
        let settingsToLoad = { ...initialSettings };
        try {
            const savedSettingsJSON = localStorage.getItem('upz-settings');
            if (savedSettingsJSON) {
                settingsToLoad = { ...settingsToLoad, ...JSON.parse(savedSettingsJSON) };
            }
        } catch (e) {
            console.error("Failed to parse settings from localStorage, resetting.", e);
            localStorage.removeItem('upz-settings');
        }

        if (!settingsToLoad.googleApiKey) {
            settingsToLoad.googleApiKey = process.env.API_KEY || '';
        }
        
        const lang = settingsToLoad.globalLanguage || 'it';
        const currentTranslations = getTranslations(lang as Language);
        setAppSettings(settingsToLoad);
        setConfigBaseSettings(settingsToLoad);

        let configToLoad = promptsConfig(currentTranslations, settingsToLoad);
        try {
            const savedConfigJSON = localStorage.getItem('upz-ai-config');
            if (savedConfigJSON) {
                const savedConfig = JSON.parse(savedConfigJSON);
                // Unisci la configurazione salvata con quella predefinita per gestire nuovi prompt
                configToLoad = { ...configToLoad, ...savedConfig };
            }
        } catch (e) {
            console.error("Failed to parse AI config from localStorage, resetting.", e);
            localStorage.removeItem('upz-ai-config');
        }

        const savedPresetName = localStorage.getItem('upz-selected-preset') as Preset['name'] | null;
        const initialPreset = presets.find(p => p.name === savedPresetName) || presets.find(p => p.name === 'Code Generation')!;
        
        setSelectedPreset(initialPreset.name);
        if (initialPreset.name !== 'Personalized') {
            for (const key in initialPreset.config) {
                const promptKey = key as keyof AIPromptConfig;
                if (configToLoad[promptKey]) {
                    const presetValue = initialPreset.config[promptKey];
                    if (presetValue?.enabled !== undefined) configToLoad[promptKey].enabled = presetValue.enabled;
                    if (presetValue?.provider) configToLoad[promptKey].provider = presetValue.provider;
                    if (presetValue?.model) configToLoad[promptKey].model = presetValue.model;
                }
            }
        }
        
        setAiConfig(configToLoad);
        setIsLoadingSettings(false);
    }, []);

    // Aggiorna la configurazione AI quando la lingua cambia
    useEffect(() => {
        setAiConfig(currentConfig => {
            const newDefaults = promptsConfig(translations, appSettings);
            const updatedConfig = { ...currentConfig };
            for(const key in newDefaults) {
                const promptKey = key as keyof AIPromptConfig;
                if (updatedConfig[promptKey]) {
                    updatedConfig[promptKey].title = newDefaults[promptKey].title;
                    updatedConfig[promptKey].description = newDefaults[promptKey].description;
                }
            }
            return updatedConfig;
        });
    }, [appSettings.globalLanguage, translations, appSettings]);

    const handleSelectPreset = useCallback((preset: Preset) => {
        setSelectedPreset(preset.name);
        localStorage.setItem('upz-selected-preset', preset.name);
        
        setAiConfig(() => {
            const newConfig = promptsConfig(translations, appSettings); // Inizia dalla configurazione di base
            if (preset.name !== 'Personalized') {
                 for (const key in preset.config) {
                    const promptKey = key as keyof AIPromptConfig;
                    if (newConfig[promptKey]) {
                        const presetValue = preset.config[promptKey];
                        if (presetValue?.enabled !== undefined) newConfig[promptKey].enabled = presetValue.enabled;
                        if (presetValue?.provider) newConfig[promptKey].provider = presetValue.provider;
                        if (presetValue?.model) newConfig[promptKey].model = presetValue.model;
                    }
                }
            }
            localStorage.setItem('upz-ai-config', JSON.stringify(newConfig));
            return newConfig;
        });
    }, [appSettings, translations]);
    
    useEffect(() => {
        const fetchAllModels = async () => {
            const providers: Provider[] = ['google', 'openrouter', 'groq', 'together', 'perplexity', 'cohere'];
            const keys: Record<Provider, string> = {
                google: appSettings.googleApiKey,
                openrouter: appSettings.openRouterApiKey,
                groq: appSettings.groqApiKey,
                together: appSettings.togetherApiKey,
                perplexity: appSettings.perplexityApiKey,
                cohere: appSettings.cohereApiKey,
            };

            const promises = providers.map(p => keys[p] ? listModels(p, keys[p]) : Promise.resolve([]));
            const results = await Promise.all(promises);

            setModelsByProvider({
                google: results[0].length > 0 ? results[0] : ['gemini-2.5-flash'],
                openrouter: results[1],
                groq: results[2],
                together: results[3],
                perplexity: results[4],
                cohere: results[5],
            });
        };
        fetchAllModels();
    }, [appSettings]);

    const handleSaveSettings = useCallback((newSettings: AppSettings) => {
        setAiConfig(currentConfig => {
            const oldDefaults = {
                provider: configBaseSettings?.defaultProvider || 'google',
                model: configBaseSettings?.defaultModel || 'gemini-2.5-flash'
            };
            const newDefaults = { provider: newSettings.defaultProvider, model: newSettings.defaultModel };

            if (oldDefaults.provider === newDefaults.provider && oldDefaults.model === newDefaults.model) {
                return currentConfig;
            }

            const updatedConfig = { ...currentConfig };
            for (const key in updatedConfig) {
                const promptKey = key as keyof AIPromptConfig;
                const prompt = updatedConfig[promptKey];
                
                if (prompt.provider === oldDefaults.provider && prompt.model === oldDefaults.model) {
                    updatedConfig[promptKey] = { ...prompt, provider: newDefaults.provider, model: newDefaults.model };
                }
            }
            localStorage.setItem('upz-ai-config', JSON.stringify(updatedConfig));
            return updatedConfig;
        });

        if (configBaseSettings?.promptImprovementProvider === configBaseSettings?.defaultProvider && configBaseSettings?.promptImprovementModel === configBaseSettings?.defaultModel) {
            newSettings.promptImprovementProvider = newSettings.defaultProvider;
            newSettings.promptImprovementModel = newSettings.defaultModel;
        }
        if (configBaseSettings?.architectProvider === configBaseSettings?.defaultProvider && configBaseSettings?.architectModel === configBaseSettings?.defaultModel) {
            newSettings.architectProvider = newSettings.defaultProvider;
            newSettings.architectModel = newSettings.defaultModel;
        }
        
        setAppSettings(newSettings);
        setConfigBaseSettings(newSettings);
        
        localStorage.setItem('upz-settings', JSON.stringify(newSettings));
    }, [configBaseSettings]);

    const updateAiConfig = (id: keyof AIPromptConfig, updates: Partial<EditablePrompt>) => {
        setSelectedPreset('Personalized');
        localStorage.setItem('upz-selected-preset', 'Personalized');
        
        const newConfig = { ...aiConfig, [id]: { ...aiConfig[id], ...updates } };
        setAiConfig(newConfig);
        localStorage.setItem('upz-ai-config', JSON.stringify(newConfig));
    };

    const handlePromptChange = useCallback((id: keyof AIPromptConfig, newContent: string) => {
        updateAiConfig(id, { content: newContent });
    }, [aiConfig]);

    const handleTogglePrompt = useCallback((id: keyof AIPromptConfig) => {
        updateAiConfig(id, { enabled: !aiConfig[id].enabled });
    }, [aiConfig]);
    
    const handleProviderChange = useCallback((id: keyof AIPromptConfig, provider: Provider) => {
        const defaultModel = modelsByProvider[provider]?.[0] || '';
        updateAiConfig(id, { provider, model: defaultModel });
    }, [modelsByProvider, aiConfig]);

    const handleModelChange = useCallback((id: keyof AIPromptConfig, model: string) => {
        updateAiConfig(id, { model });
    }, [aiConfig]);

    const value = useMemo(() => ({
        appSettings,
        aiConfig,
        modelsByProvider,
        isLoadingSettings,
        selectedPreset,
        presets,
        t,
        handleSaveSettings,
        handleSelectPreset,
        handlePromptChange,
        handleTogglePrompt,
        handleProviderChange,
        handleModelChange,
    }), [
        appSettings,
        aiConfig,
        modelsByProvider,
        isLoadingSettings,
        selectedPreset,
        t,
        handleSaveSettings,
        handleSelectPreset,
        handlePromptChange,
        handleTogglePrompt,
        handleProviderChange,
        handleModelChange
    ]);

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

/**
 * Hook personalizzato per accedere facilmente al AppContext.
 * @returns {AppContextType} Lo stato e le funzioni del context.
 * @throws Se utilizzato al di fuori di un AppProvider.
 */
export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
