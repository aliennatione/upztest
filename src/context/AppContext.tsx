import React, { createContext, useState, useContext, ReactNode } from 'react';
import { AIService } from '../services/AIService';
import { IFile, parseAIResponse } from '../utils/parseAIResponse';

// Define the shape of the context
interface AppContextType {
  generatedFiles: IFile[];
  isLoading: boolean;
  error: string | null;
  generateProject: (prompt: string) => Promise<void>;
}

// Create the context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Create the provider component
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [generatedFiles, setGeneratedFiles] = useState<IFile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateProject = async (prompt: string) => {
    setIsLoading(true);
    setError(null);
    setGeneratedFiles([]); // Clear previous files

    try {
      const rawResponse = await AIService.generateCode(prompt);
      const files = parseAIResponse(rawResponse);
      setGeneratedFiles(files);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{ generatedFiles, isLoading, error, generateProject }}>
      {children}
    </AppContext.Provider>
  );
};

// Create a custom hook for using the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
