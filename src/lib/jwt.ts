import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "ml_session";

export interface SessionJwtPayload {
  sub: string;
  role: "USER" | "ADMIN";
  isSeller: boolean;
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET wajib disetel (min. 16 karakter) pada mode production");
    }
    return new TextEncoder().encode("marketlayo-local-dev-secret-change-in-production-2026");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionJwtPayload): Promise<string> {
  return new SignJWT({
    role: payload.role,
    isSeller: payload.isSeller,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionJwtPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (!payload.sub) return null;
    const role = payload.role === "ADMIN" ? "ADMIN" : "USER";
    const isSeller = Boolean(payload.isSeller);
    return { sub: String(payload.sub), role, isSeller };
  } catch {
    return null;
  }
}
