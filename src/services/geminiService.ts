import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function detectSensitiveCase(tipo_tramite: string, resumen?: string) {
  if (!resumen) return { isSensitive: false };

  const prompt = `Analiza la siguiente solicitud de trámite para una gestoría. 
  Determina si es un "CASO SENSIBLE" que requiere atención humana inmediata.
  Un caso es sensible si el tono es urgente, desesperado, agresivo, o si el tipo de trámite combinado con el resumen sugiere una situación crítica (ej: quiebra, embargo, urgencia extrema).

  Tipo de trámite: ${tipo_tramite}
  Resumen: ${resumen}

  Responde en formato JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSensitive: { type: Type.BOOLEAN },
            reason: { type: Type.STRING, description: "Razón de la sensibilidad si aplica" }
          },
          required: ["isSensitive"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Error detecting sensitive case:", error);
    return { isSensitive: false };
  }
}

export async function generateMissingDataEmail(nombre_cliente: string, missingFields: string[], tipo_tramite: string) {
  const prompt = `Genera un email profesional y amable para un cliente de una gestoría.
  El cliente se llama "${nombre_cliente || 'Estimado cliente'}" y está intentando realizar un trámite de "${tipo_tramite}".
  Faltan los siguientes datos obligatorios: ${missingFields.join(", ")}.
  Pídeles amablemente que nos proporcionen esta información para poder procesar su solicitud.
  El tono debe ser servicial y profesional.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error generating email:", error);
    return "Lo sentimos, faltan datos en su solicitud. Por favor, complete todos los campos obligatorios.";
  }
}
