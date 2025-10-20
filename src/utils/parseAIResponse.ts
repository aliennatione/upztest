/**
 * Questo file contiene le utilità per analizzare la risposta strutturata dall'API di Gemini.
 */

/**
 * Definisce la struttura di un oggetto file.
 */
export interface IFile {
  path: string;
  content: string;
}

/**
 * Analizza la stringa di testo grezza restituita dal modello di IA e la divide in un array di oggetti IFile.
 * La funzione si aspetta che ogni file sia in un blocco di codice markdown, con il percorso del file
 * specificato come commento sulla prima riga.
 *
 * Esempio di input:
 * ```javascript
 * // src/App.jsx
 * console.log('Hello');
 * ```
 *
 * @param rawResponse - La stringa di testo grezza dall'API di Gemini.
 * @returns Un array di oggetti IFile.
 */
export const parseAIResponse = (rawResponse: string): IFile[] => {
  const files: IFile[] = [];
  
  // Regex per trovare i blocchi di codice markdown e catturare la lingua, il percorso e il contenuto.
  // La regex cerca un commento opzionale all'inizio per il percorso del file.
  const codeBlockRegex = /```(?:[a-z]+)?\n(?:\/\/|#|<!--)\s*(.*?)\s*\n([\s\S]*?)\n```/g;

  let match;
  while ((match = codeBlockRegex.exec(rawResponse)) !== null) {
    const path = match[1].trim();
    const content = match[2].trim();

    if (path && content) {
      files.push({ path, content });
    }
  }
  
  // Se non vengono trovati file con la prima regex, prova un formato più semplice
  // che non richiede un commento per il percorso, ma lo deduce dal tag della lingua
  if (files.length === 0) {
      const simplerRegex = /```[a-z]*\n([\s\S]*?)\n```/g;
      let simpleMatch;
      let fileCount = 1;
      while ((simpleMatch = simplerRegex.exec(rawResponse)) !== null) {
          const content = simpleMatch[1].trim();
          if (content) {
              // Crea un percorso di file generico poiché non è specificato
              files.push({ path: `file${fileCount++}.txt`, content });
          }
      }
  }

  console.log(`Parsed ${files.length} files from AI response.`);
  return files;
};
