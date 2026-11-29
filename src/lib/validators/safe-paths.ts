const PRIVATE_FILE_RE = /^[a-z0-9-]+\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i;

export function isValidPrivateStoragePath(
  pathValue: string,
  expectedFolder: "seller-identities" | "payment-proofs",
  ownerUserId: string
): boolean {
  if (!pathValue || pathValue.includes("..") || pathValue.includes("\\") || pathValue.includes("\0")) {
    return false;
  }
  if (!pathValue.startsWith(`${expectedFolder}/${ownerUserId}/`)) {
    return false;
  }
  return PRIVATE_FILE_RE.test(pathValue);
}

export function isValidPublicMediaUrl(url: string): boolean {
  if (!url || url.includes("..") || url.includes("\\") || url.includes("\0")) {
    return false;
  }
  if (url.startsWith("/api/files/public/") || url.startsWith("/images/")) {
    return true;
  }
  return false;
}

export function sanitizeExternalOrLocalUrl(rawUrl: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) {
    throw new Error("Tautan tujuan wajib diisi");
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    return trimmed;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Format tautan tujuan tidak valid");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Tautan eksternal hanya boleh menggunakan http:// atau https://");
  }
  return parsed.toString();
}
