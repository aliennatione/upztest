import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import './PromptInput.css';

const PromptInput: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const { generateProject, isLoading } = useAppContext(); // Changed from generateCode to generateProject

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      generateProject(prompt); // Changed from generateCode to generateProject
    }
  };

  return (
    <div className="prompt-container">
      <form onSubmit={handleSubmit} className="prompt-form">
        <textarea
          className="prompt-textarea"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Descrivi l'applicazione che vorresti costruire... Ad esempio: 'un contatore con pulsanti per incrementare e decrementare'"
          disabled={isLoading}
        />
        <button type="submit" className="prompt-button" disabled={isLoading}>
          {isLoading ? 'Generazione...' : 'Genera Progetto'}
        </button>
      </form>
    </div>
  );
};

export default PromptInput;
