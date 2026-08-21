import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { extractedActions, recordings } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(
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

    return NextResponse.json(actions);
  } catch (error) {
    console.error("Error fetching actions:", error);
    return NextResponse.json(
      { error: "Failed to fetch actions" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordingId = parseInt(id);
    const body = await request.json();

    const [action] = await db
      .insert(extractedActions)
      .values({
        recordingId,
        stepOrder: body.stepOrder,
        actionType: body.actionType,
        target: body.target || null,
        value: body.value || null,
        description: body.description,
        selector: body.selector || null,
        url: body.url || null,
        metadata: body.metadata || {},
      })
      .returning();

    await db
      .update(recordings)
      .set({ status: "analyzed", updatedAt: new Date() })
      .where(eq(recordings.id, recordingId));

    return NextResponse.json(action);
  } catch (error) {
    console.error("Error adding action:", error);
    return NextResponse.json(
      { error: "Failed to add action" },
      { status: 500 }
    );
  }
}
