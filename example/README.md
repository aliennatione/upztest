# UPZ0.4 - Universal AI Project Zipper

<div align="center">
  <p><strong>Il tuo architetto software potenziato dall'AI.</strong></p>
  <p>Crea, refattorizza e documenta interi progetti partendo da una semplice idea, un repository GitHub, file locali o una chat interattiva.</p>
</div>

---

## 🤔 Perché UPZ?

**UPZ0.4** è uno strumento web versatile progettato per accelerare il ciclo di vita dello sviluppo software. Sfrutta più provider di intelligenza artificiale (come Google Gemini, Groq e altri) per aiutarti a creare interi progetti da zero, refattorizzare codice esistente, generare documentazione completa, scrivere test e molto altro ancora, il tutto all'interno di un ambiente di sviluppo completo e altamente personalizzabile.

È progettato per essere **immediatamente eseguibile nel browser, senza alcuna fase di build**, rendendolo estremamente facile da usare, ospitare e modificare.

## ✨ Funzionalità Principali

-   **Metodi di Input Flessibili**: Inizia un progetto da:
    -   📝 **Una Semplice Idea**: Lascia che l'AI espanda il tuo concetto in una struttura di file completa e pronta all'uso.
    -   📂 **File/Cartelle Locali**: Carica il tuo progetto esistente per refattorizzarlo, documentarlo o migliorarlo.
    -   🐙 **Un Repository GitHub**: Incolla semplicemente un URL pubblico per clonarlo e iniziare a lavorare.
    -   💬 **Chat Interattiva con l'Architetto**: Conversa con un architetto AI per definire i requisiti del tuo progetto da zero.
    -   📄 **Importazione da Chat Gemini**: Importa un'intera conversazione da Gemini tramite un **link di condivisione** o un file `.txt`/`.md` esportato per trasformare la tua sessione di brainstorming in codice.
-   **Motore AI Potente e Personalizzabile**:
    -   🔧 **Supporto Multi-Provider**: Scegli diversi provider AI (Google, Groq, OpenRouter, ecc.) e modelli per compiti diversi. Ottimizza per velocità, costo o qualità del codice.
    -   ⚙️ **Prompt Modificabili**: Perfeziona ogni prompt AI integrato per adattarlo alle tue esigenze specifiche e al tuo stile di codifica.
    -   🚀 **Azioni AI On-Demand**: Refattorizza il codice, aggiungi docstring, genera test unitari, migliora il tuo README, crea una wiki di progetto e altro ancora con un solo clic.
-   **Editor di Codice Integrato**:
    -   🌳 **Contesto Multi-File**: Seleziona più file o cartelle per fornire un contesto più ampio per le azioni AI.
    -   ↔️ **Visualizzatore di Diff**: Rivedi visivamente tutte le modifiche generate dall'AI prima di accettarle.
    -   ↩️ **Annulla Modifiche**: Ripristina l'ultima modifica salvata a un file con un solo clic.
    -   💾 **Pieno Controllo Manuale**: Aggiungi, elimina e modifica i file direttamente nell'editor.
-   **Integrazione Perfetta con GitHub**:
    -   🔐 **Autenticazione Sicura**: Aggiungi il tuo Personal Access Token di GitHub nelle impostazioni.
    -   ✨ **Esportazione Diretta**: Invia il tuo intero progetto a un repository GitHub **nuovo o esistente** direttamente dall'app.
-   **Zero Installazione**: Funziona interamente nel tuo browser. Le tue chiavi API sono memorizzate localmente e non lasciano mai la tua macchina.

Per istruzioni dettagliate su tutte le funzionalità, consulta la **Guida Utente** integrata (clicca sull'icona '?' nell'app) o leggi il [file direttamente](./docs/USER_GUIDE.md).

## 🚀 Deployment

Questo progetto è un'applicazione web statica senza fase di build, il che lo rende incredibilmente facile da distribuire.

### GitHub Pages (Opzione Gratuita Consigliata)
1.  Esegui il push del codice nel tuo repository GitHub.
2.  Vai alle **Impostazioni** del tuo repository > **Pages**.
3.  Sotto "Build and deployment", per la **Sorgente**, seleziona **"Deploy from a branch"**.
4.  Per il **Branch**, seleziona `main` e la cartella `/(root)`, quindi clicca su **Salva**.
5.  Il tuo sito sarà online all'indirizzo `https://<tuo-username>.github.io/<tuo-repo-name>/` in pochi minuti.

> **Nota**: Affinché il provider Google Gemini funzioni su un sito distribuito, devi configurare la chiave API tramite l'interfaccia ufficiale di Google Cloud o AI Studio, impostando i referer HTTP corretti per autorizzare il tuo URL di GitHub Pages.

### Vercel & Netlify
Per Vercel o Netlify, collega semplicemente il tuo repository GitHub e utilizza le impostazioni predefinite. I file `vercel.json` inclusi garantiranno che tutto funzioni correttamente.

## 🛠️ Configurazione per lo Sviluppo Locale

Interessato a contribuire? Fantastico! Ecco come iniziare:
1.  **Esegui il fork del repository**.
2.  **Clona il tuo fork**:
    ```bash
    git clone https://github.com/TUO_USERNAME/upz-ai.git
    cd upz-ai
    ```
3.  **Avvia un server web locale**: Poiché si tratta di un progetto a zero build, hai solo bisogno di un server web locale.
    -   **Metodo Consigliato (VS Code)**: Installa l'estensione [**Live Server**](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer). Apri la cartella del progetto in VS Code e clicca sul pulsante `Go Live` nella barra di stato in basso a destra.
    -   **Metodo Alternativo (Python)**: Se hai Python installato, esegui questo comando nella cartella principale del progetto:
        ```bash
        python -m http.server
        ```
4.  **Apri il browser** all'indirizzo del server locale (solitamente `http://127.0.0.1:5500` per Live Server o `http://localhost:8000` per Python).
5.  **Configura le Impostazioni**: Clicca sull'icona a forma di ingranaggio nell'app per aggiungere le tue chiavi API. Ora puoi aggiungere la chiave di Google Gemini direttamente qui.

## 🤝 Contribuire

I contributi sono benvenuti! Ti preghiamo di leggere le nostre [**Linee Guida per la Contribuzione**](./CONTRIBUTING.md) per conoscere il nostro processo di sviluppo, come proporre correzioni di bug e miglioramenti, e come creare e testare le tue modifiche.

Tutti i contributori sono tenuti a rispettare il nostro [**Codice di Condotta**](./CODE_OF_CONDUCT.md).

## 📄 Licenza

Questo progetto è concesso in licenza sotto la Licenza MIT. Vedi il file [**LICENSE**](LICENSE) per i dettagli.