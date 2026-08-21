import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { extractedActions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { generatePlaywrightCode, type ParsedAction } from "@/lib/nlp-parser";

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

    if (actions.length === 0) {
      return NextResponse.json(
        { error: "No actions found" },
        { status: 400 }
      );
    }

    const parsedActions: ParsedAction[] = actions.map((a) => ({
      actionType: a.actionType,
      target: a.target,
      value: a.value,
      description: a.description,
      selector: a.selector,
      url: a.url,
    }));

    const code = generatePlaywrightCode(parsedActions);

    return NextResponse.json({ code, actions });
  } catch (error) {
    console.error("Error generating code:", error);
    return NextResponse.json(
      { error: "Failed to generate code" },
      { status: 500 }
    );
  }
}
