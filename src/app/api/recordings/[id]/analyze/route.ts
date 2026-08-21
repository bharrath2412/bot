import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { recordings, extractedActions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { parseNaturalLanguage } from "@/lib/nlp-parser";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordingId = parseInt(id);

    const body = await request.json();
    const { textDescription } = body;

    if (!textDescription) {
      return NextResponse.json(
        { error: "Text description is required" },
        { status: 400 }
      );
    }

    // Parse natural language into actions
    const parsedActions = parseNaturalLanguage(textDescription);

    if (parsedActions.length === 0) {
      return NextResponse.json(
        {
          error:
            "Could not extract any actions from the description. Please be more specific.",
        },
        { status: 400 }
      );
    }

    // Delete existing actions for this recording
    await db
      .delete(extractedActions)
      .where(eq(extractedActions.recordingId, recordingId));

    // Insert new parsed actions
    const insertedActions = [];
    for (let i = 0; i < parsedActions.length; i++) {
      const action = parsedActions[i];
      const [inserted] = await db
        .insert(extractedActions)
        .values({
          recordingId,
          stepOrder: i + 1,
          actionType: action.actionType,
          target: action.target,
          value: action.value,
          description: action.description,
          selector: action.selector,
          url: action.url,
          metadata: {},
        })
        .returning();
      insertedActions.push(inserted);
    }

    // Update recording status
    await db
      .update(recordings)
      .set({ status: "analyzed", updatedAt: new Date() })
      .where(eq(recordings.id, recordingId));

    return NextResponse.json({
      actions: insertedActions,
      totalActions: insertedActions.length,
    });
  } catch (error) {
    console.error("Error analyzing recording:", error);
    return NextResponse.json(
      { error: "Failed to analyze recording" },
      { status: 500 }
    );
  }
}
