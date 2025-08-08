import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSessionSchema, insertMessageSchema } from "@shared/schema";
import { conductInterview, generateInsights } from "./services/openai";
import multer from "multer";
import path from "path";
import { promises as fs } from "fs";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(app: Express): Promise<Server> {
  // Create new session
  app.post("/api/sessions", async (req, res) => {
    try {
      const data = insertSessionSchema.parse(req.body);
      const session = await storage.createSession(data);
      res.json(session);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get all sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getAllSessions();
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get session by ID
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update session
  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const updates = req.body;
      const session = await storage.updateSession(req.params.id, updates);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Upload design files
  app.post("/api/sessions/:id/upload", upload.array("files"), async (req, res) => {
    try {
      const sessionId = req.params.id;
      const files = req.files as any[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const designFiles = files.map(file => ({
        url: `/uploads/${file.filename}`,
        name: file.originalname,
        type: file.mimetype
      }));

      const updatedSession = await storage.updateSession(sessionId, {
        designFiles: [...(session.designFiles || []), ...designFiles]
      });

      res.json(updatedSession);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Serve uploaded files
  app.use("/uploads", async (req, res, next) => {
    try {
      const filePath = path.join(process.cwd(), "uploads", req.path);
      await fs.access(filePath);
      res.sendFile(filePath);
    } catch {
      res.status(404).json({ message: "File not found" });
    }
  });

  // Get messages for session
  app.get("/api/sessions/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesBySession(req.params.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Send message and get AI response
  app.post("/api/sessions/:id/messages", async (req, res) => {
    try {
      const sessionId = req.params.id;
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Save user message
      const userMessage = await storage.createMessage({
        sessionId,
        role: "user",
        content
      });

      // Get conversation history
      const allMessages = await storage.getMessagesBySession(sessionId);
      const conversationHistory = allMessages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Generate AI response
      const aiResponse = await conductInterview(content, conversationHistory.slice(0, -1));

      // Save AI message
      const assistantMessage = await storage.createMessage({
        sessionId,
        role: "assistant",
        content: aiResponse
      });

      res.json({
        userMessage,
        assistantMessage
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate insights for session
  app.post("/api/sessions/:id/insights", async (req, res) => {
    try {
      const sessionId = req.params.id;
      
      const messages = await storage.getMessagesBySession(sessionId);
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const insights = await generateInsights(conversationHistory);
      
      const savedInsights = await storage.createInsights({
        sessionId,
        ...insights
      });

      // Update session status
      await storage.updateSession(sessionId, { status: "completed" });

      res.json(savedInsights);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get insights for session
  app.get("/api/sessions/:id/insights", async (req, res) => {
    try {
      const insights = await storage.getInsightsBySession(req.params.id);
      if (!insights) {
        return res.status(404).json({ message: "Insights not found" });
      }
      res.json(insights);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
