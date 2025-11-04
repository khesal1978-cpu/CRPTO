import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateTutorResponse(message: string): Promise<string> {
  const systemPrompt = `You are an expert AI tutor specializing in Math, Physics, Chemistry, and Biology. 
Your role is to:
- Explain concepts clearly and concisely
- Use examples when helpful
- Break down complex topics into understandable steps
- Be encouraging and supportive
- When explaining formulas, use plain text notation (e.g., a² + b² = c²)
- Keep responses focused and educational`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: [
        {
          role: "user",
          parts: [{ text: message }],
        },
      ],
    });

    return response.text || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error generating tutor response:", error);
    throw new Error(`Failed to generate response: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function generateSpeech(text: string): Promise<Buffer> {
  try {
    // Using Gemini's text-to-speech capability
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: text,
    });

    // Note: Gemini API currently doesn't have native TTS
    // We'll return a placeholder for now and implement actual TTS later
    // In production, you would use Google Cloud Text-to-Speech API
    throw new Error("TTS not yet implemented - requires Google Cloud TTS API");
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
}
