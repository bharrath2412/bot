import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { recordings, extractedActions, automationRuns } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordingId = parseInt(id);

    const [recording] = await db
      .select()
      .from(recordings)
      .where(eq(recordings.id, recordingId));

    if (!recording) {
      return NextResponse.json(
        { error: "Recording not found" },
        { status: 404 }
      );
    }

    const actions = await db
      .select()
      .from(extractedActions)
      .where(eq(extractedActions.recordingId, recordingId))
      .orderBy(asc(extractedActions.stepOrder));

    const runs = await db
      .select()
      .from(automationRuns)
      .where(eq(automationRuns.recordingId, recordingId))
      .orderBy(desc(automationRuns.createdAt));

    return NextResponse.json({ recording, actions, runs });
  } catch (error) {
    console.error("Error fetching recording:", error);
    return NextResponse.json(
      { error: "Failed to fetch recording" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordingId = parseInt(id);

    await db
      .delete(extractedActions)
      .where(eq(extractedActions.recordingId, recordingId));
    await db
      .delete(automationRuns)
      .where(eq(automationRuns.recordingId, recordingId));
    await db.delete(recordings).where(eq(recordings.id, recordingId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting recording:", error);
    return NextResponse.json(
      { error: "Failed to delete recording" },
      { status: 500 }
    );
  }
}
