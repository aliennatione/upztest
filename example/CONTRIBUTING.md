# Contribuire a UPZ0.4

Prima di tutto, grazie per aver considerato di contribuire! Sono persone come te che fanno prosperare progetti open source come questo.

Questo documento fornisce le linee guida per contribuire al progetto. Sentiti libero di proporre modifiche a questo documento in una pull request.

## Codice di Condotta

Questo progetto e tutti coloro che vi partecipano sono governati dal [Codice di Condotta](CODE_OF_CONDUCT.md). Partecipando, ci si aspetta che tu rispetti questo codice. Ti preghiamo di segnalare comportamenti inaccettabili.

## Come Posso Contribuire?

### Segnalazione di Bug

-   **Assicurati che il bug non sia già stato segnalato** cercando su GitHub tra le [Issues](https://github.com/your/repo/issues).
-   Se non riesci a trovare un'issue aperta che affronti il problema, [aprine una nuova](https://github.com/your/repo/issues/new) utilizzando il template "Segnalazione di bug".
-   Assicurati di includere un **titolo e una descrizione chiari**, quante più informazioni pertinenti possibili e, se possibile, i passaggi per riprodurre il bug.

### Suggerimento di Miglioramenti

-   Hai un'idea per una nuova funzionalità o un miglioramento? Apri una nuova issue utilizzando il template "Richiesta di funzionalità".
-   Descrivi chiaramente il problema che stai cercando di risolvere e la soluzione che proponi. Questo ci permette di discutere l'idea e coordinare gli sforzi.

### Processo di Pull Request

1.  **Fai un fork del repository** e crea il tuo branch da `main`: `git checkout -b nome-della-tua-feature`.
2.  **Configura il tuo ambiente di sviluppo** come descritto nella sezione [Sviluppo Locale del README.md](README.md#️-configurazione-per-lo-sviluppo-locale).
3.  **Apporta le tue modifiche**. Assicurati che il tuo codice sia ben commentato e segua lo stile esistente.
4.  **Aggiungi/aggiorna la documentazione** per eventuali nuove funzionalità o modifiche. I commenti TSDoc sono ampiamente utilizzati e attesi per il nuovo codice.
5.  **Assicurati che le tue modifiche non introducano errori** testando l'applicazione localmente.
6.  **Esegui il commit delle tue modifiche** seguendo le nostre [Guide di Stile per i Commit](#messaggi-di-commit-git).
7.  **Esegui il push sul tuo branch**: `git push origin nome-della-tua-feature`.
8.  **Apri una nuova pull request** con un titolo e una descrizione chiari delle tue modifiche. Collega eventuali issue pertinenti.

## Guide di Stile

### Messaggi di Commit Git

-   Usa il tempo presente ("Add feature" non "Added feature").
-   Usa il modo imperativo ("Move cursor to..." non "Moves cursor to...").
-   Limita la prima riga a 72 caratteri o meno.
-   Fai riferimento a issue e pull request liberamente dopo la prima riga (es. "Closes #123").

### Guida di Stile TypeScript/React

-   **Documentazione**: Tutto il nuovo codice (funzioni, tipi, componenti) deve essere documentato usando **TSDoc**. Questo è fondamentale per la manutenibilità.
-   **Tipi**: Usa `interface` per le API pubbliche e le forme dei dati (es. in `types.ts`). Usa `type` per i tipi interni a un modulo o per tipi di unione/intersezione complessi.
-   **Evita `any`**: Sforzati di usare tipi specifici. Se un tipo è sconosciuto, `unknown` è preferibile a `any`.
-   **Modularità**: Mantieni i componenti focalizzati su una singola responsabilità. Estrai la logica complessa in hooks (`hooks/`) e le interazioni con API/dati in servizi (`services/`).

## Linee Guida per Contributori AI

Se sei un assistente AI o stai usando un'AI per contribuire, segui queste linee guida aggiuntive:

1.  **Identificati**: Nella descrizione della tua Pull Request, dichiara che il contributo è stato generato (o assistito) da un'AI.
2.  **Un Cambiamento Logico per PR**: Ogni pull request dovrebbe concentrarsi su un singolo, atomico cambiamento (es. "Aggiungi il servizio X", "Refattorizza il componente Y", "Correggi il bug Z"). Non raggruppare modifiche non correlate.
3.  **Segui le Istruzioni Esistenti**: Aderisci rigorosamente a tutte le linee guida di stile, commento e documentazione menzionate in questo documento e nell'architettura del progetto.
4.  **Genera Documentazione**: Per ogni nuovo codice che aggiungi, genera commenti TSDoc completi e accurati.
5.  **Contesto è Chiave**: Quando generi codice, fai riferimento ai file esistenti e alla [documentazione dell'architettura](./docs/ARCHITECTURE.md) per comprendere il contesto e mantenere la coerenza.

Grazie per il tuo contributo!