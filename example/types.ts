/**
 * @file Contiene le definizioni dei tipi TypeScript globali utilizzati in tutta l'applicazione.
 * La documentazione TSDoc estensiva in questo file è fondamentale per la comprensione della
 * struttura dei dati del progetto.
 * @module types
 */

/**
 * Rappresenta un singolo file all'interno della struttura del progetto.
 * Questa è l'unità fondamentale con cui l'applicazione lavora.
 * @interface ParsedFile
 * @property {string} path - Il percorso completo del file, incluse le directory (es. "src/components/Button.tsx").
 * @property {string} content - Il contenuto testuale del file.
 */
export interface ParsedFile {
  path: string;
  content: string;
}

/**
 * Rappresenta una richiesta di caricamento di file da parte dell'utente.
 * Include un flag per la decompressione opzionale degli archivi ZIP, permettendo
 * una gestione flessibile degli input compressi.
 * @interface FileUploadRequest
 * @property {File} file - L'oggetto File nativo del browser.
 * @property {boolean} decompress - Se `true`, l'applicazione tenterà di decomprimere il file se è un archivio ZIP.
 */
export interface FileUploadRequest {
  file: File;
  decompress: boolean;
}

/**
 * Definisce i provider AI supportati dall'applicazione.
 * L'aggiunta di un nuovo valore qui è il primo passo per integrare un nuovo provider AI.
 * @typedef {('google' | 'openrouter' | 'groq' | 'together' | 'perplexity' | 'cohere')} Provider
 */
export type Provider = 'google' | 'openrouter' | 'groq' | 'together' | 'perplexity' | 'cohere';

/**
 * Definisce le modalità di input disponibili nella vista di input principale.
 * Controlla quale componente di upload viene visualizzato.
 * @typedef {('upload' | 'github' | 'text' | 'gemini')} InputMode
 */
export type InputMode = 'upload' | 'github' | 'text' | 'gemini';


/**
 * Rappresenta un prompt AI configurabile dall'utente nelle impostazioni.
 * Ogni istanza di questo tipo definisce un'azione AI specifica (es. refactoring, generazione README).
 * @interface EditablePrompt
 * @property {keyof AIPromptConfig} id - Un identificatore univoco per il prompt, che corrisponde alla sua chiave in `AIPromptConfig`.
 * @property {string} title - Un titolo leggibile per l'interfaccia utente (es. "Refactoring Codice").
 * @property {string} description - Una breve descrizione della funzione del prompt, visualizzata nelle impostazioni.
 * @property {string} content - Il testo del template del prompt vero e proprio. Può contenere segnaposto come `{CODE_PLACEHOLDER}`.
 * @property {boolean} enabled - Se `true`, questa azione AI è disponibile e può essere eseguita.
 * @property {Provider} provider - Il provider AI (es. 'google') da utilizzare per questo specifico prompt.
 * @property {string} model - Il modello AI specifico (es. 'gemini-2.5-flash') da utilizzare per questo prompt.
 */
export interface EditablePrompt {
    id: keyof AIPromptConfig;
    title: string;
    description: string;
    content: string;
    enabled: boolean;
    provider: Provider;
    model: string;
}

/**
 * Definisce la struttura per l'intero stato di configurazione dell'AI.
 * Contiene tutti i prompt modificabili dall'utente, permettendo una personalizzazione granulare
 * del comportamento dell'AI.
 * @interface AIPromptConfig
 */
export interface AIPromptConfig {
    projectOverview: EditablePrompt;
    fileFinder: EditablePrompt;
    docExtractor: EditablePrompt;
    readmeGenerator: EditablePrompt;
    wikiGenerator: EditablePrompt;
    codeRefactorer: EditablePrompt;
    codeReviewer: EditablePrompt;
    testGenerator: EditablePrompt;
    projectNameSuggester: EditablePrompt;
    docstringGenerator: EditablePrompt;
    architect: EditablePrompt;
    architectFinalizer: EditablePrompt;
    translator: EditablePrompt;
    commitMessageGenerator: EditablePrompt;
}

/**
 * Rappresenta le impostazioni globali dell'applicazione, incluse le credenziali API
 * e i modelli predefiniti per ciascun provider. Questo oggetto viene salvato nel localStorage.
 * @interface AppSettings
 */
export interface AppSettings {
    googleApiKey: string;
    openRouterApiKey: string;
    groqApiKey: string;
    togetherApiKey: string;
    perplexityApiKey: string;
    cohereApiKey: string;
    githubPat: string;
    defaultProvider: Provider;
    defaultModel: string;
    promptImprovementProvider: Provider;
    promptImprovementModel: string;
    architectProvider: Provider;
    architectModel: string;
    globalLanguage: 'it' | 'en';
}

/**
 * Definisce la struttura per una configurazione preimpostata (preset).
 * Consente agli utenti di applicare rapidamente un insieme di stati (abilitato/disabilitato),
 * provider e modelli a tutti i prompt con un solo clic.
 * @interface Preset
 * @property {('Speedy Draft' | 'Code Generation' | 'Documentation Pro' | 'Test & Document' | 'Wiki Generator' | 'Code Polisher' | 'Full Power' | 'Personalized')} name - Il nome del preset, visualizzato nell'interfaccia utente.
 * @property {Partial<Record<keyof AIPromptConfig, { enabled?: boolean, provider?: Provider, model?: string }>>} config - La configurazione parziale da applicare. `Partial` significa che non tutti i prompt devono essere definiti.
 */
export interface Preset {
    name: 'Speedy Draft' | 'Code Generation' | 'Documentation Pro' | 'Test & Document' | 'Wiki Generator' | 'Code Polisher' | 'Full Power' | 'Personalized';
    config: Partial<Record<keyof AIPromptConfig, { enabled?: boolean, provider?: Provider, model?: string }>>;
}

/**
 * Rappresenta un suggerimento generato dall'AI, come un nuovo file.
 * Utilizzato per la modale interattiva dei suggerimenti (es. "Trova File" o "Genera Wiki").
 * @interface AISuggestion
 * @property {string} id - Un ID univoco per il suggerimento (utilizzato per la chiave React).
 * @property {'file'} type - Il tipo di suggerimento (attualmente solo 'file').
 * @property {string} path - Il percorso del file suggerito.
 * @property {string} content - Il contenuto del file suggerito.
 * @property {boolean} accepted - Se l'utente ha contrassegnato questo suggerimento per l'accettazione nella modale.
 */
export interface AISuggestion {
  id: string;
  type: 'file';
  path: string;
  content: string;
  accepted: boolean;
}

/**
 * Rappresenta un prompt di esempio bilingue per la sezione "Inizia con un esempio".
 * @interface ExamplePrompt
 */
export interface ExamplePrompt {
    en: {
        title: string;
        content: string;
    };
    it: {
        title: string;
        content: string;
    };
}

/**
 * Rappresenta un singolo messaggio in una sessione di chat interattiva.
 * @interface ChatMessage
 * @property {('user' | 'model')} role - Il ruolo dell'autore del messaggio.
 * @property {string} content - Il contenuto testuale del messaggio.
 */
export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

/**
 * Definisce i parametri per una richiesta di generazione multimodale (es. testo + audio).
 * Utilizzato per funzionalità come la trascrizione audio.
 * @interface MultipartAIRequest
 * @property {Provider} provider - Il provider AI da utilizzare (attualmente solo 'google' per questa funzionalità).
 * @property {AppSettings} settings - Le impostazioni globali dell'applicazione.
 * @property {string} model - Il modello AI specifico da utilizzare.
 * @property {string} textPart - La parte testuale del prompt.
 * @property {object} dataPart - La parte di dati non testuali.
 * @property {string} dataPart.mimeType - Il tipo MIME dei dati (es. "audio/wav").
 * @property {string} dataPart.data - I dati codificati in base64.
 */
export interface MultipartAIRequest {
    provider: 'google'; // La trascrizione è attualmente specifica per Gemini
    settings: AppSettings;
    model: string;
    textPart: string;
    dataPart: {
        mimeType: string;
        data: string; // Dati codificati in base64
    };
}
