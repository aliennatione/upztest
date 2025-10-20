
import React, { createContext, useState, ReactNode, useContext } from 'react';

// Define the shape of the context state
interface AppContextType {
  userInput: string;
  setUserInput: (input: string) => void;
  generatedCode: string;
  setGeneratedCode: (code: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

// Create the context
export const AppContext = createContext<AppContextType | undefined>(undefined);

// Create the provider component
export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userInput, setUserInput] = useState("");
  const [generatedCode, setGeneratedCode] = useState("// Generated code will appear here");
  const [isLoading, setIsLoading] = useState(false);
  
  const value = {
    userInput,
    setUserInput,
    generatedCode,
    setGeneratedCode,
    isLoading,
    setIsLoading
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the AppContext
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
