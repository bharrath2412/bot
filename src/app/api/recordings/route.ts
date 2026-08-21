import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { recordings, extractedActions } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET() {
  try {
    const allRecordings = await db
      .select()
      .from(recordings)
      .orderBy(desc(recordings.createdAt));
    return NextResponse.json(allRecordings);
  } catch (error) {
    console.error("Error fetching recordings:", error);
    return NextResponse.json(
      { error: "Failed to fetch recordings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("video") as File | null;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const uniqueName = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
    const filePath = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    const [recording] = await db
      .insert(recordings)
      .values({
        name: name || file.name,
        description: description || null,
        fileName: uniqueName,
        fileSize: buffer.length,
        status: "uploaded",
      })
      .returning();

    return NextResponse.json(recording);
  } catch (error) {
    console.error("Error uploading recording:", error);
    return NextResponse.json(
      { error: "Failed to upload recording" },
      { status: 500 }
    );
  }
}
