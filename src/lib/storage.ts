import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type PublicFolder = "products" | "avatars" | "qris" | "banners";
export type PrivateFolder = "seller-identities" | "payment-proofs";
export type UploadScope = "product" | "avatar" | "qris" | "banner" | "seller-identity" | "payment-proof";

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

export class StoragePathError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "StoragePathError";
    this.status = status;
  }
}

export class StorageValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "StorageValidationError";
    this.status = status;
  }
}

export function getStorageRoot(): string {
  return path.resolve(process.cwd(), process.env.STORAGE_ROOT || "./storage");
}

function assertCleanSegment(raw: string): string {
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    throw new StoragePathError("Segmen path tidak valid");
  }
  if (
    !decoded ||
    decoded === "." ||
    decoded === ".." ||
    decoded.includes("..") ||
    decoded.includes("/") ||
    decoded.includes("\\") ||
    decoded.includes("\0") ||
    raw.includes("..") ||
    raw.includes("\\")
  ) {
    throw new StoragePathError("Path traversal terdeteksi dan ditolak");
  }
  return decoded;
}

export function resolveSafeStoragePath(
  visibility: "public" | "private",
  segments: string[]
): string {
  if (!segments.length) {
    throw new StoragePathError("Path file wajib diisi");
  }
  const cleanSegments = segments.map(assertCleanSegment);
  const baseDir = path.resolve(getStorageRoot(), visibility);
  const target = path.resolve(baseDir, ...cleanSegments);
  const basePrefix = baseDir.endsWith(path.sep) ? baseDir : `${baseDir}${path.sep}`;
  if (!target.startsWith(basePrefix)) {
    throw new StoragePathError("Akses di luar direktori storage ditolak");
  }
  return target;
}

export function validateImageFile(
  bytes: Buffer,
  mimeType: string
): { ext: "jpg" | "png" | "webp"; mime: string } {
  if (!bytes || bytes.length === 0) {
    throw new StorageValidationError("File gambar kosong");
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new StorageValidationError("Ukuran gambar melebihi batas maksimal 3 MB");
  }

  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP";

  if (isJpeg && (mimeType === "image/jpeg" || mimeType === "image/jpg")) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (isPng && mimeType === "image/png") {
    return { ext: "png", mime: "image/png" };
  }
  if (isWebp && mimeType === "image/webp") {
    return { ext: "webp", mime: "image/webp" };
  }

  throw new StorageValidationError("Format gambar harus JPEG, PNG, atau WebP yang valid");
}

export function getMimeTypeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  return "image/jpeg";
}

export async function saveUploadedFile(options: {
  visibility: "public" | "private";
  folder: PublicFolder | PrivateFolder;
  ownerId?: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<{ relativePath: string; url: string }> {
  const { ext } = validateImageFile(options.buffer, options.mimeType);
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const segments = options.ownerId
    ? [options.folder, options.ownerId, fileName]
    : [options.folder, fileName];

  const absPath = resolveSafeStoragePath(options.visibility, segments);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, options.buffer);

  const relativePath = segments.join("/");
  const url =
    options.visibility === "public"
      ? `/api/files/public/${relativePath}`
      : `/api/files/private/${relativePath}`;
  return { relativePath, url };
}

export async function deleteStoredFile(
  visibility: "public" | "private",
  relativePath: string
): Promise<boolean> {
  if (!relativePath) return false;
  const segments = relativePath.split("/").filter(Boolean);
  const absPath = resolveSafeStoragePath(visibility, segments);
  try {
    await fs.unlink(absPath);
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }
    throw err;
  }
}

export async function canAccessPrivateFile(
  user: { id: string; role: "USER" | "ADMIN" },
  segments: string[],
  checkCounterparty: (paymentProofRelPath: string, userId: string) => Promise<boolean>
): Promise<boolean> {
  if (segments.length < 3) return false;
  if (user.role === "ADMIN") return true;

  const [folder, ownerId] = segments;
  if (folder !== "seller-identities" && folder !== "payment-proofs") {
    return false;
  }
  if (ownerId === user.id) {
    return true;
  }
  if (folder === "payment-proofs") {
    const relPath = segments.join("/");
    return checkCounterparty(relPath, user.id);
  }
  return false;
}
