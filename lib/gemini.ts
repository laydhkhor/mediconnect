import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });

export async function getAIResponse(prompt: string, context: string) {
  const model = ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        role: "user",
        parts: [{ text: `You are a helpful medical assistant for MediConnect. 
        Context: ${context}
        User says: ${prompt}
        Provide a concise, helpful response. If the user wants to book, show prescriptions, or check availability, guide them or confirm you can help.` }]
      }
    ],
    config: {
      systemInstruction: "You are a professional medical assistant. Be empathetic, clear, and efficient. Do not provide medical diagnoses, only administrative and general health guidance.",
      tools: [{ googleSearch: {} }]
    }
  });

  const response = await model;
  return response.text;
}

export async function findNearbyClinics(lat: number, lng: number) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "What good clinics or pharmacies are nearby?",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    },
  });
  
  return {
    text: response.text,
    places: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
}

export async function suggestPrescription(diagnosis: string, symptoms: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        role: "user",
        parts: [{ text: `Suggest a medical prescription for the following:
        Diagnosis: ${diagnosis}
        Symptoms: ${symptoms}
        
        Provide the response in JSON format with:
        - medicines: array of { name, dosage, duration }
        - advice: string (lifestyle/dietary advice)
        - followUp: string (when to see the doctor again)
        
        IMPORTANT: Include a strong disclaimer that this is an AI suggestion and must be verified by a licensed physician.` }]
      }
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  if (!response.text) return { medicines: [], advice: "No advice available", followUp: "Consult doctor" };
  return JSON.parse(response.text);
}

export async function getMedicalSuggestion(query: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        role: "user",
        parts: [{ text: `Provide professional medical information and suggestions for the following query: "${query}". 
        Include:
        - Brief overview of the condition or medicine.
        - Common treatments or usage.
        - Important precautions or side effects.
        - A strong disclaimer that this is for informational purposes only and not a substitute for professional medical advice.` }]
      }
    ],
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  return response.text;
}
