import {
  pgTable,
  text,
  timestamp,
  integer,
  jsonb,
  serial,
  varchar,
} from "drizzle-orm/pg-core";

export const recordings = pgTable("recordings", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  fileName: varchar("file_name", { length: 500 }).notNull(),
  fileSize: integer("file_size").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("uploaded"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const extractedActions = pgTable("extracted_actions", {
  id: serial("id").primaryKey(),
  recordingId: integer("recording_id")
    .references(() => recordings.id)
    .notNull(),
  stepOrder: integer("step_order").notNull(),
  actionType: varchar("action_type", { length: 100 }).notNull(),
  target: text("target"),
  value: text("value"),
  description: text("description").notNull(),
  selector: text("selector"),
  url: text("url"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const automationRuns = pgTable("automation_runs", {
  id: serial("id").primaryKey(),
  recordingId: integer("recording_id")
    .references(() => recordings.id)
    .notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  currentStep: integer("current_step").default(0),
  totalSteps: integer("total_steps").default(0),
  logs: jsonb("logs"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
