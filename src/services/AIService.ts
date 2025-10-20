import { GoogleGenerativeAI } from "@google/generative-ai";
import { createProjectPrompt } from "./prompts";

// Get the API key from environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("VITE_GEMINI_API_KEY is not set in the environment.");
}

// Initialize the GoogleGenerativeAI with the API key
const genAI = new GoogleGenerativeAI(apiKey);

// Function to generate code using the Gemini API
const generateCode = async (userInput: string): Promise<string> => {
  console.log(`Generating code for prompt: ${userInput}`);

  // Use the detailed prompt from our prompts file
  const fullPrompt = createProjectPrompt(userInput);

  try {
    // For text-only input, use the gemini-pro model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("Structured project code generated successfully.");
    
    // For now, we return the entire multi-file string.
    // In a more advanced version, we could parse this string 
    // and create the files programmatically.
    return text;

  } catch (error) {
    console.error("Error generating code from Gemini API:", error);
    throw new Error("Failed to generate code. Please check the console for details.");
  }
};

export const AIService = {
  generateCode,
};
