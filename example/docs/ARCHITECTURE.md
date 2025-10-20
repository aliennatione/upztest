# Architettura dell'Applicazione

Questo documento fornisce una panoramica di alto livello dell'architettura dell'applicazione UPZ0.4. È destinato agli sviluppatori che desiderano comprendere, modificare o estendere il progetto.

## Filosofia di Progettazione

-   **Zero Build-Step & Semplicità**: L'applicazione è progettata per funzionare direttamente nel browser senza una fase di transpiling o bundling. Utilizza ES Modules nativi tramite un `importmap` in `index.html`. Questo riduce drasticamente la complessità, elimina le dipendenze di build e rende il progetto immediatamente accessibile a chiunque abbia familiarità con HTML, CSS e JavaScript/TypeScript.
-   **UI Basata su Componenti**: L'interfaccia utente è costruita con React, promuovendo la riutilizzabilità e la manutenibilità.
-   **Logica Orientata ai Servizi**: La logica di business, le chiamate API e le trasformazioni complesse dei dati sono incapsulate in uno strato di `services`, mantenendo i componenti della UI snelli e focalizzati sulla presentazione.
-   **Stato Modulare tramite Hooks e Context**: Lo stato globale (impostazioni, configurazione AI) è gestito tramite React Context. Lo stato della UI e la logica complessa dei componenti sono estratti in hooks personalizzati per promuovere la modularità, la leggibilità e la separazione delle responsabilità.

## Struttura delle Directory

```
/
├── components/         # Componenti React per l'interfaccia utente
│   ├── common/         # Componenti UI generici e riutilizzabili (es. CollapsibleSection)
│   └── icons.tsx       # Componenti SVG per le icone
├── contexts/           # Provider di React Context per lo stato globale (AppContext)
├── hooks/              # Hooks React personalizzati per la gestione dello stato e della logica
├── services/           # Logica di business, client API e funzioni di utilità
├── docs/               # Documentazione del progetto (come questo file)
├── .github/            # File specifici di GitHub (template per issue/PR)
├── index.html          # Il punto di ingresso HTML principale
├── index.tsx           # Il punto di ingresso principale dell'applicazione React
├── types.ts            # Definizioni globali dei tipi TypeScript
└── ...                 # Altri file (README, LICENSE, ecc.)
```

## Flusso Dati e Architettura dello Stato

L'architettura dello stato è stata refattorizzata per essere più modulare e manutenibile.

### `App.tsx` - L'Orchestratore

Il componente `App.tsx` ora funge principalmente da **orchestratore**. Il suo ruolo è:
1.  **Inizializzare gli hooks personalizzati** (`useEditor`, `useAIActions`, `useModals`) che gestiscono le diverse parti dello stato.
2.  **Gestire la logica di navigazione di primo livello** (es. passare dalla vista `input` alla vista `editor`).
3.  **Comporre i componenti della UI**, passando loro lo stato e le funzioni necessarie dagli hooks, agendo come un ponte tra i diversi sottosistemi.

### Hooks Personalizzati (`hooks/`)

La logica di stato complessa è stata estratta in hooks riutilizzabili e focalizzati:

-   **`useEditor.ts`**: Gestisce **tutto ciò che riguarda lo stato dell'editor di progetto**.
    -   **Stato gestito**: `parsedFiles`, `selectedFilePath` (per l'editor di testo), `selectedFilePaths` (per il contesto AI multi-file), `editorContent`, `isEditorDirty`, `projectName`.
    -   **Funzionalità chiave**: Include la logica per la cronologia delle modifiche (`fileHistory`) e la funzione `handleUndo`, essenziale per un'esperienza utente indulgente.
    -   **Responsabilità**: Centralizza la logica di manipolazione dei file, la selezione e il salvataggio dei contenuti, mantenendo i componenti della UI puliti.

-   **`useAIActions.ts`**: Centralizza **tutta la logica per le azioni AI on-demand**.
    -   **Stato gestito**: `diffData` (per la visualizzazione delle differenze), `suggestions` (per i file suggeriti dall'AI), `codeReviewContent`.
    -   **Funzionalità chiave**: Espone funzioni chiare (`handleRefactorRequest`, `handleGenerateTests`, `handleSuggestName`, ecc.) che chiamano i servizi appropriati e gestiscono la risposta, aggiornando lo stato dell'editor o mostrando modali.
    -   **Dipendenze**: Utilizza `selectedFilePaths` da `useEditor` per determinare il contesto delle sue azioni.

-   **`useModals.ts`**: Semplifica la gestione di **tutte le finestre modali**.
    -   **Stato gestito**: Contiene uno stato booleano per ogni modale (es. `isUserGuideOpen`, `isGitHubExportModalOpen`).
    -   **Funzionalità chiave**: Fornisce semplici funzioni per aprire e chiudere ciascuna modale (`openUserGuide`, `closeUserGuide`), astraendo la logica di visibilità dai componenti principali.

### `contexts/AppContext.tsx`

-   **Scopo**: Fornisce un contenitore di stato globale per le **impostazioni persistenti** e la **configurazione AI**.
-   **Responsabilità**:
    -   Caricamento e salvataggio di `AppSettings` (chiavi API, modelli predefiniti) e `AIPromptConfig` da/in `localStorage`.
    -   Gestione della lingua e fornitura della funzione di traduzione (`t`).
    -   Recupero e caching dei modelli disponibili per ogni provider (`modelsByProvider`).
    -   Gestione della logica dei "preset" per la configurazione rapida dell'AI.

### `services/aiClient.ts`

-   **Scopo**: Il servizio più critico. Agisce come un **adattatore (Adapter Pattern)** unificato per tutti i provider AI esterni.
-   **Responsabilità**:
    -   `performAiGeneration`, `performAiChat` e `performMultipartAiGeneration` sono le uniche funzioni che comunicano con le API esterne.
    -   Traduce una richiesta interna standardizzata (`AIRequest`, `AIChatRequest`) nel formato specifico richiesto dall'API di destinazione (Google, Groq, Cohere, ecc.).
    -   Centralizza la logica di recupero delle chiavi API e la gestione degli errori comuni.
-   **Vantaggio**: Questo design rende banale l'aggiunta di nuovi provider AI, poiché le modifiche sono isolate in questo singolo file, senza impattare il resto dell'applicazione.

## Come Estendere UPZ

Questa sezione fornisce esempi pratici per estendere le funzionalità dell'applicazione.

### 1. Aggiungere un Nuovo Provider AI

Supponiamo di voler aggiungere un nuovo provider chiamato "NovaAI".

1.  **`types.ts`**: Aggiungi `'nova'` al tipo `Provider`.
    ```typescript
    export type Provider = 'google' | 'openrouter' | /*...*/ | 'nova';
    ```
2.  **`types.ts`**: Aggiungi un campo per la chiave API in `AppSettings`.
    ```typescript
    export interface AppSettings {
        // ... altre chiavi
        novaApiKey: string;
    }
    ```
3.  **`services/aiClient.ts`**:
    -   Aggiungi la configurazione di base in `PROVIDER_CONFIG` (se compatibile con OpenAI) o gestiscila separatamente.
    -   Aggiorna `getApiKeyForProvider` per restituire `settings.novaApiKey`.
    -   In `performAiGeneration` e `performAiChat`, aggiungi un blocco `if (provider === 'nova') { ... }` con la logica per chiamare l'API di NovaAI e formattare la risposta nel formato `AIResponse` standard.
4.  **`components/SettingsView.tsx`**:
    -   Aggiungi un nuovo `<APIKeyInput>` per `novaApiKey`.
    -   Aggiungi `<option value="nova">NovaAI</option>` nei selettori di provider.
5.  **`contexts/AppContext.tsx`**: Aggiungi `nova: []` a `modelsByProvider` e gestisci il recupero dei modelli in `useEffect`.

### 2. Aggiungere una Nuova Azione AI

Supponiamo di voler aggiungere un'azione "Generate Dockerfile".

1.  **`types.ts`**: Aggiungi `dockerfileGenerator` a `AIPromptConfig`.
2.  **`services/prompts.ts`**:
    -   Definisci il prompt predefinito per `dockerfileGenerator` in `promptsConfig`.
    -   Aggiungi la nuova azione ai `presets` se necessario.
3.  **`services/i18n.ts`**: Aggiungi le traduzioni per il titolo, la descrizione e i tooltip della nuova azione in `aiPrompts`.
4.  **Crea `services/dockerService.ts`**:
    -   Crea una nuova funzione `generateDockerfile(settings, promptConfig, context)` che chiama `performAiGeneration`.
5.  **`hooks/useAIActions.ts`**:
    -   Crea una nuova funzione `handleGenerateDockerfile` che chiama `dockerService.generateDockerfile`.
    -   Gestisci la risposta (es. aggiungendo un nuovo file o mostrando una modale).
6.  **`components/AIActionPanel.tsx`**:
    -   Aggiungi un nuovo `<ActionButton>` che chiama `onGenerateDockerfile`.
    -   Definisci la logica per abilitarlo/disabilitarlo in base al contesto selezionato.
7.  **`components/SettingsView.tsx`**: Aggiungi il `PromptEditor` per la nuova azione nel tab "AI Behavior".

Questo approccio modulare assicura che le nuove funzionalità siano ben isolate e facili da implementare.