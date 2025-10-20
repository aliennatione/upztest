import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import './CodeDisplay.css'; // Importeremo un nuovo file CSS

const CodeDisplay: React.FC = () => {
  const { generatedFiles, isLoading, error } = useAppContext();
  const [activeFile, setActiveFile] = useState<string | null>(null);

  // Quando i file generati cambiano, imposta il primo file come attivo
  useEffect(() => {
    if (generatedFiles.length > 0) {
      setActiveFile(generatedFiles[0].path);
    } else {
      setActiveFile(null);
    }
  }, [generatedFiles]);

  const getActiveFileContent = () => {
    if (!activeFile) return '';
    const file = generatedFiles.find(f => f.path === activeFile);
    return file ? file.content : 'Seleziona un file per visualizzarne il contenuto.';
  };

  if (isLoading) {
    return <div className="code-display-container loading">Generazione del progetto in corso...</div>;
  }

  if (error) {
    return <div className="code-display-container error">Errore: {error}</div>;
  }

  if (generatedFiles.length === 0) {
    return (
      <div className="code-display-container empty">
        <h2>Benvenuto in AI Project Builder</h2>
        <p>Descrivi l'applicazione che vorresti costruire nella casella di testo a sinistra, e l'IA genererà per te una struttura di progetto completa.</p>
      </div>
    );
  }

  return (
    <div className="code-display-container">
      <div className="tabs">
        {generatedFiles.map(file => (
          <button
            key={file.path}
            className={`tab-button ${file.path === activeFile ? 'active' : ''}`}
            onClick={() => setActiveFile(file.path)}
          >
            {file.path}
          </button>
        ))}
      </div>
      <div className="code-content">
        <pre>
          <code>{getActiveFileContent()}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeDisplay;
