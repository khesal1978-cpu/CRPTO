import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatMessageSchema } from "@shared/schema";
import { generateTutorResponse } from "./gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // Chat endpoint - generates AI tutor response
  app.post("/api/chat", async (req, res) => {
    try {
      const result = chatMessageSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ error: "Invalid request", details: result.error });
      }

      const { message } = result.data;
      const response = await generateTutorResponse(message);

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to generate response";
      res.status(500).json({ error: "Failed to generate response", message: errorMessage });
    }
  });

  // TTS endpoint - generates audio from text
  // Note: This is a placeholder - actual TTS requires Google Cloud TTS API
  app.post("/api/tts", async (req, res) => {
    try {
      res.status(501).json({ 
        error: "TTS not yet implemented",
        message: "Text-to-speech requires Google Cloud Text-to-Speech API integration" 
      });
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ error: "Failed to generate speech" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
