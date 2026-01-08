
import { GoogleGenAI } from "@google/genai";

// Fix: Initializing GoogleGenAI using the specific named parameter and direct environment variable access as required.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateActivityIdeas = async (courseName: string, category: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un experto pedagogo. Genera 3 ideas creativas para una actividad de "${category}" para el curso "${courseName}". Cada idea debe tener un título y una descripción corta. Responde en español.`,
    });
    // Fix: Accessing .text as a property on the GenerateContentResponse object.
    return response.text;
  } catch (error) {
    console.error("Error generating ideas:", error);
    return "No se pudieron generar ideas en este momento.";
  }
};
