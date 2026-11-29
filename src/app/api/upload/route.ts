import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  saveUploadedFile,
  StorageValidationError,
  type PrivateFolder,
  type PublicFolder,
  type UploadScope,
} from "@/lib/storage";

const SCOPE_MAP: Record<
  UploadScope,
  { visibility: "public" | "private"; folder: PublicFolder | PrivateFolder; scopedByOwner: boolean }
> = {
  product: { visibility: "public", folder: "products", scopedByOwner: false },
  avatar: { visibility: "public", folder: "avatars", scopedByOwner: false },
  qris: { visibility: "public", folder: "qris", scopedByOwner: false },
  banner: { visibility: "public", folder: "banners", scopedByOwner: false },
  "seller-identity": { visibility: "private", folder: "seller-identities", scopedByOwner: true },
  "payment-proof": { visibility: "private", folder: "payment-proofs", scopedByOwner: true },
};

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const rawScope = String(formData.get("scope") || "product") as UploadScope;
    const mapping = SCOPE_MAP[rawScope];
    if (!mapping) {
      return NextResponse.json({ error: "Scope unggahan tidak valid" }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const saved = await saveUploadedFile({
      visibility: mapping.visibility,
      folder: mapping.folder,
      ownerId: mapping.scopedByOwner ? user.id : undefined,
      buffer: bytes,
      mimeType: file.type,
    });

    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    if (err instanceof StorageValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Gagal mengunggah gambar" }, { status: 500 });
  }
}
