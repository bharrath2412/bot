import { pool } from "./index";

/**
 * Idempotent schema bootstrap.
 *
 * Runs once at server start (see src/instrumentation.ts) so the database
 * tables exist on any deployment target without a separate migration step.
 * CREATE TABLE IF NOT EXISTS is safe to run on every boot / cold start.
 */
export async function ensureSchema(): Promise<void> {
  const statements = [
    `CREATE TABLE IF NOT EXISTS "recordings" (
      "id" serial PRIMARY KEY,
      "name" varchar(255) NOT NULL,
      "description" text,
      "file_name" varchar(500) NOT NULL,
      "file_size" integer NOT NULL,
      "status" varchar(50) DEFAULT 'uploaded' NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS "extracted_actions" (
      "id" serial PRIMARY KEY,
      "recording_id" integer NOT NULL REFERENCES "recordings"("id"),
      "step_order" integer NOT NULL,
      "action_type" varchar(100) NOT NULL,
      "target" text,
      "value" text,
      "description" text NOT NULL,
      "selector" text,
      "url" text,
      "metadata" jsonb,
      "created_at" timestamp DEFAULT now() NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS "automation_runs" (
      "id" serial PRIMARY KEY,
      "recording_id" integer NOT NULL REFERENCES "recordings"("id"),
      "status" varchar(50) DEFAULT 'pending' NOT NULL,
      "started_at" timestamp,
      "completed_at" timestamp,
      "current_step" integer DEFAULT 0,
      "total_steps" integer DEFAULT 0,
      "logs" jsonb,
      "created_at" timestamp DEFAULT now() NOT NULL
    );`,
  ];

  for (const statement of statements) {
    await pool.query(statement);
  }
}
