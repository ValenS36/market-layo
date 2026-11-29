import { describe, it, expect } from "vitest";
import { signSessionToken, resolveAuthenticatedUser } from "@/lib/auth";
import { registerSchema, sellerRegisterSchema } from "@/lib/validators/auth";

describe("Auth JWT + DB-Verified RBAC & Registration Validation", () => {
  it("rejects suspended user immediately even when JWT signature is still valid", async () => {
    const token = await signSessionToken({ sub: "u_123", role: "USER", isSeller: true });
    const suspended = await resolveAuthenticatedUser(token, async () => ({
      id: "u_123",
      fullName: "Akun Nonaktif",
      email: "a@unsri.ac.id",
      role: "USER",
      isSeller: true,
      isActive: false,
      avatarUrl: null,
      defaultLocationId: null,
    }));
    expect(suspended).toBeNull();
  });

  it("reflects latest DB role/isSeller changes instead of stale JWT claims", async () => {
    const staleToken = await signSessionToken({ sub: "u_456", role: "USER", isSeller: false });
    const fresh = await resolveAuthenticatedUser(staleToken, async () => ({
      id: "u_456",
      fullName: "Penjual Baru",
      email: "b@unsri.ac.id",
      role: "USER",
      isSeller: true,
      isActive: true,
      avatarUrl: null,
      defaultLocationId: null,
    }));
    expect(fresh?.isSeller).toBe(true);
  });

  it("requires community agreement on register and mandatory identityDocPath on seller registration", () => {
    expect(
      registerSchema.safeParse({
        fullName: "Budi",
        email: "b@x.com",
        password: "password123",
        defaultLocationId: "loc_palem_raya",
        agreeRules: false,
      }).success
    ).toBe(false);

    expect(
      sellerRegisterSchema.safeParse({
        displayName: "Lapak Budi",
        codAreaNote: "Timbangan",
        identityDocPath: "",
        agreeSellerRules: true,
      }).success
    ).toBe(false);
  });
});
