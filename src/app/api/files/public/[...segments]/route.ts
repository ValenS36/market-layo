import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import {
  getMimeTypeFromFilename,
  resolveSafeStoragePath,
  StoragePathError,
} from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ segments: string[] }> }
) {
  try {
    const { segments } = await context.params;
    const absPath = resolveSafeStoragePath("public", segments);
    const bytes = await fs.readFile(absPath);
    const contentType = getMimeTypeFromFilename(absPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    if (err instanceof StoragePathError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });
  }
}
