# AI Project Builder 🚀

Questo è un prototipo di applicazione React che sfrutta l'API di Google Gemini per generare codice da prompt in linguaggio naturale. L'utente può inserire un'idea per un progetto e l'IA genererà una bozza di codice, che viene visualizzata in un editor di base.

Questa applicazione è costruita per essere eseguita interamente nel browser e può essere distribuita come sito statico su piattaforme come GitHub Pages.

## ✨ Funzionalità

-   **Interfaccia Semplice:** Un layout pulito a due colonne con un'area di input per le idee e un visualizzatore di codice.
-   **Generazione di Codice AI:** Si integra con l'API di Google Gemini (`gemini-pro`) per trasformare le idee in codice strutturato di un intero progetto.
-   **Gestione dello Stato:** Utilizza React Context API per una gestione dello stato centralizzata e semplice.
-   **Pronta per la Distribuzione Statica:** Configurata con Vite per una facile compilazione e distribuzione.

## ⚠️ Avviso di Sicurezza Importante

Questa applicazione esegue chiamate all'API di Gemini direttamente dal lato client (browser). Ciò significa che **la tua chiave API di Gemini sarà esposta pubblicamente** nel codice sorgente del sito web distribuito.

-   ✅ **USARE** per progetti personali, prototipi o hobby dove la chiave API può essere facilmente ruotata o ha un utilizzo limitato.
-   ❌ **NON USARE** in un'applicazione di produzione con dati sensibili o un volume di traffico elevato. Per la produzione, utilizza un backend (ad esempio, una Cloud Function o un server Node.js) che funga da proxy per mantenere segreta la tua chiave API.

## 🤝 Contribuire

I contributi sono ciò che rende la comunità open source un posto fantastico dove imparare, ispirare e creare. Qualsiasi contributo tu faccia è **molto apprezzato**.

Per favore, leggi le nostre [linee guida per contribuire](CONTRIBUTING.md) prima di iniziare. Ci aspettiamo inoltre che tutti i partecipanti aderiscano al nostro [Codice di Condotta](CODE_OF_CONDUCT.md).

## 🚀 Guida Introduttiva

Segui questi passaggi per eseguire una copia del progetto in locale.

### Prerequisiti

-   [Node.js](https://nodejs.org/) (versione 18.x o successiva consigliata)
-   `npm` (incluso con Node.js)
-   Una chiave API di [Google Gemini](https://aistudio.google.com/app/apikey).

### Installazione

1.  **Clona il repository:**
    ```bash
    git clone <URL_DEL_TUO_REPOSITORY>
    cd <NOME_DELLA_CARTELLA_DEL_PROGETTO>
    ```

2.  **Installa le dipendenze:**
    ```bash
    npm install
    ```

3.  **Configura le variabili d'ambiente:**
    -   Crea una copia del file `.env.example` e rinominala in `.env`.
        ```bash
        cp .env.example .env
        ```
    -   Apri il nuovo file `.env` e sostituisci `YOUR_API_KEY_HERE` con la tua vera chiave API di Gemini.
        ```
        VITE_GEMINI_API_KEY="xxx-xxxxxxxxxxxxxxxxx"
        ```
    Il file `.gitignore` è già configurato per ignorare `.env`, quindi la tua chiave non verrà accidentalmente caricata su Git.

## 💻 Utilizzo

Per avviare il server di sviluppo locale, esegui:

```bash
npm run dev
```

Apri il browser e vai all'URL mostrato nel terminale (di solito `http://localhost:5173`). Ora puoi inserire un prompt e generare codice!

## 🌐 Distribuzione su GitHub Pages

1.  **Imposta il `base` path in `vite.config.ts`:**
    Apri `vite.config.ts` e modifica l'opzione `base` con il nome del tuo repository GitHub.

    ```ts
    // vite.config.ts
    import { defineConfig } from 'vite'
    import react from '@vitejs/plugin-react'

    export default defineConfig({
      plugins: [react()],
      base: '/NOME-DEL-TUO-REPOSITORY/', // <-- AGGIUNGI QUESTA RIGA
    })
    ```

2.  **Crea la build di produzione:**
    Questo comando compilerà la tua applicazione nella cartella `dist`.
    ```bash
    npm run build
    ```

3.  **Distribuisci su GitHub:**
    Segui le istruzioni di GitHub per distribuire un sito da un ramo (solitamente `main` o `gh-pages`) e una cartella (`/dist`). Puoi trovare una guida [qui](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
