import { type Session, type InsertSession, type Message, type InsertMessage, type Insights, type InsertInsights } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session operations
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined>;
  getAllSessions(): Promise<Session[]>;

  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBySession(sessionId: string): Promise<Message[]>;

  // Insights operations
  createInsights(insights: InsertInsights): Promise<Insights>;
  getInsightsBySession(sessionId: string): Promise<Insights | undefined>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private messages: Map<string, Message>;
  private insights: Map<string, Insights>;

  constructor() {
    this.sessions = new Map();
    this.messages = new Map();
    this.insights = new Map();
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      ...insertSession,
      id,
      createdAt: new Date(),
      status: insertSession.status || "upload",
      designFiles: insertSession.designFiles || [],
      figmaLink: insertSession.figmaLink || null,
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async getAllSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      timestamp: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesBySession(sessionId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  async createInsights(insertInsights: InsertInsights): Promise<Insights> {
    const id = randomUUID();
    const insights: Insights = {
      ...insertInsights,
      id,
      createdAt: new Date(),
      keyQuotes: insertInsights.keyQuotes || [],
      painPoints: insertInsights.painPoints || [],
      suggestions: insertInsights.suggestions || [],
      whatWorkedWell: insertInsights.whatWorkedWell || [],
      keyInsights: insertInsights.keyInsights || [],
    };
    this.insights.set(id, insights);
    return insights;
  }

  async getInsightsBySession(sessionId: string): Promise<Insights | undefined> {
    return Array.from(this.insights.values()).find(insight => insight.sessionId === sessionId);
  }
}

export const storage = new MemStorage();
