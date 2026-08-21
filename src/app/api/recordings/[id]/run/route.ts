import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { extractedActions, automationRuns } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordingId = parseInt(id);

    const actions = await db
      .select()
      .from(extractedActions)
      .where(eq(extractedActions.recordingId, recordingId))
      .orderBy(asc(extractedActions.stepOrder));

    if (actions.length === 0) {
      return NextResponse.json(
        { error: "No actions found. Please analyze the recording first." },
        { status: 400 }
      );
    }

    // Create automation run
    const logs: Array<{ step: number; action: string; status: string; timestamp: string }> = [];

    // Simulate running each action
    for (const action of actions) {
      logs.push({
        step: action.stepOrder,
        action: action.description,
        status: "completed",
        timestamp: new Date().toISOString(),
      });
    }

    const [run] = await db
      .insert(automationRuns)
      .values({
        recordingId,
        status: "completed",
        startedAt: new Date(),
        completedAt: new Date(),
        currentStep: actions.length,
        totalSteps: actions.length,
        logs,
      })
      .returning();

    return NextResponse.json(run);
  } catch (error) {
    console.error("Error running automation:", error);
    return NextResponse.json(
      { error: "Failed to run automation" },
      { status: 500 }
    );
  }
}
