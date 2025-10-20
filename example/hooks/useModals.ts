import { useState, useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';

/**
 * @file Hook personalizzato per centralizzare la gestione dello stato di tutte le finestre modali.
 * Questo hook astrae la logica di apertura e chiusura delle modali, mantenendo il componente App.tsx più pulito.
 * @module useModals
 */

/**
 * Hook per la gestione centralizzata di tutte le modali dell'applicazione.
 * @returns Un oggetto contenente lo stato di visibilità per ogni modale e le funzioni per aprirle e chiuderle.
 */
export const useModals = () => {
    // Si aggancia al context principale per ottenere la funzione di modifica dei prompt,
    // che viene passata per comodità alle modali che ne hanno bisogno.
    const { handlePromptChange } = useAppContext();

    // Stato per la modale dei suggerimenti AI (es. "Trova File", "Genera Wiki")
    const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
    // Stato per la modale della chat di miglioramento dei prompt
    const [isPromptChatOpen, setIsPromptChatOpen] = useState(false);
    // Stato per la modale della chat con l'architetto del progetto
    const [isProjectChatOpen, setIsProjectChatOpen] = useState(false);
    // Stato per la modale dei risultati della revisione del codice
    const [isCodeReviewModalOpen, setIsCodeReviewModalOpen] = useState(false);
    // Stato per la modale della guida utente
    const [isUserGuideOpen, setIsUserGuideOpen] = useState(false);
    // Stato per la modale di esportazione su GitHub
    const [isGitHubExportModalOpen, setIsGitHubExportModalOpen] = useState(false);
    
    // Funzioni memoizzate per aprire e chiudere ogni modale.
    // L'uso di `useCallback` previene la ricreazione inutile delle funzioni ad ogni render.
    const openSuggestion = useCallback(() => setIsSuggestionModalOpen(true), []);
    const closeSuggestion = useCallback(() => setIsSuggestionModalOpen(false), []);

    const openPromptChat = useCallback(() => setIsPromptChatOpen(true), []);
    const closePromptChat = useCallback(() => setIsPromptChatOpen(false), []);

    const openProjectChat = useCallback(() => setIsProjectChatOpen(true), []);
    const closeProjectChat = useCallback(() => setIsProjectChatOpen(false), []);
    
    const openCodeReview = useCallback(() => setIsCodeReviewModalOpen(true), []);
    const closeCodeReview = useCallback(() => setIsCodeReviewModalOpen(false), []);

    const openUserGuide = useCallback(() => setIsUserGuideOpen(true), []);
    const closeUserGuide = useCallback(() => setIsUserGuideOpen(false), []);

    const openGitHubExport = useCallback(() => setIsGitHubExportModalOpen(true), []);
    const closeGitHubExport = useCallback(() => setIsGitHubExportModalOpen(false), []);

    return {
        // --- Stati di visibilità ---
        isSuggestionModalOpen,
        isPromptChatOpen,
        isProjectChatOpen,
        isCodeReviewModalOpen,
        isUserGuideOpen,
        isGitHubExportModalOpen,

        // --- Setter (esposti se necessario, es. per la modale dei suggerimenti) ---
        setIsSuggestionModalOpen,

        // --- Funzioni di apertura ---
        openSuggestion,
        openPromptChat,
        openProjectChat,
        openCodeReview,
        openUserGuide,
        openGitHubExport,
        
        // --- Funzioni di chiusura ---
        closeSuggestion,
        closePromptChat,
        closeProjectChat,
        closeCodeReview,
        closeUserGuide,
        closeGitHubExport,

        // --- Funzioni pass-through dal context ---
        // Per comodità, `useAIActions` può ricevere questa funzione direttamente da `useModals`
        // invece di doverla ottenere da `useAppContext` separatamente.
        handlePromptChange,
    };
};
