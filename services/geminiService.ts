
import { GoogleGenAI, Type } from "@google/genai";
import { ImageSize } from '../types';

export const getGeminiResponse = async (prompt: string, history: {role: string, parts: any[]}[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: "You are a world-class music theory professor. Explain concepts clearly, provide examples, and if asked for a scale or chord, describe its intervals and character. Always be encouraging and academic yet accessible.",
    },
  });

  return response.text;
};

export const generateTheoryImage = async (prompt: string, size: ImageSize) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: `High quality musical visualization: ${prompt}. Artistic, high detail, educational aesthetic.` }],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: size
      }
    },
  });

  const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (imagePart?.inlineData) {
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  }
  return null;
};

export const analyzeTheoryQuery = async (query: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, description: "either 'scale', 'chord', or 'general'" },
                    root: { type: Type.STRING, description: "The root note like C, F#, Eb" },
                    name: { type: Type.STRING, description: "The name of the scale/chord like 'Major', 'Minor', 'Dorian', '7th'" },
                    notes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of notes in the scale/chord" }
                }
            }
        }
    });
    return JSON.parse(response.text || '{}');
}
