import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  designFiles: json("design_files").$type<{ url: string; name: string; type: string }[]>().default([]),
  figmaLink: text("figma_link"),
  status: text("status").notNull().default("upload"), // upload, interview, completed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  role: text("role").notNull(), // user, assistant
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insights = pgTable("insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  keyQuotes: json("key_quotes").$type<string[]>().default([]),
  painPoints: json("pain_points").$type<string[]>().default([]),
  suggestions: json("suggestions").$type<string[]>().default([]),
  whatWorkedWell: json("what_worked_well").$type<string[]>().default([]),
  keyInsights: json("key_insights").$type<string[]>().default([]),
  sessionStats: json("session_stats").$type<{
    duration: string;
    questionsAsked: number;
    userResponses: number;
    confidenceScore: number;
  }>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
});

export const insertInsightsSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Insights = typeof insights.$inferSelect;
export type InsertInsights = z.infer<typeof insertInsightsSchema>;
