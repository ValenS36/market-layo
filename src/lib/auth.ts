import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken, verifySessionToken } from "@/lib/jwt";

export { SESSION_COOKIE_NAME, signSessionToken, verifySessionToken };

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: "USER" | "ADMIN";
  isSeller: boolean;
  isActive: boolean;
  avatarUrl: string | null;
  defaultLocationId: string | null;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export async function resolveAuthenticatedUser(
  token: string | undefined,
  loadUser: (id: string) => Promise<SessionUser | null>
): Promise<SessionUser | null> {
  if (!token) return null;
  const decoded = await verifySessionToken(token);
  if (!decoded) return null;
  const user = await loadUser(decoded.sub);
  if (!user || !user.isActive) {
    return null;
  }
  return user;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return resolveAuthenticatedUser(token, async (id) => {
    const row = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isSeller: true,
        isActive: true,
        avatarUrl: true,
        defaultLocationId: true,
      },
    });
    return row;
  });
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Silakan masuk terlebih dahulu", 401);
  }
  return user;
}

export async function requireSeller(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.isSeller) {
    throw new AuthError("Fitur ini khusus Penjual Terverifikasi", 403);
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new AuthError("Akses ditolak: khusus Admin Sistem", 403);
  }
  return user;
}

export async function requireAdminOrRedirect(): Promise<SessionUser> {
  const { redirect } = await import("next/navigation");
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
    throw new AuthError("Autentikasi diperlukan", 401);
  }
  if (user.role !== "ADMIN") {
    redirect("/");
    throw new AuthError("Akses ditolak", 403);
  }
  return user;
}
