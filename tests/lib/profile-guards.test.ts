import { describe, it, expect } from "vitest";
import { sanitizeProfileUpdateForRole, ProfileRuleError } from "@/lib/services/profile";

describe("Role-Based Profile Update Guard", () => {
  it("blocks non-sellers from modifying seller displayName, COD area, or QRIS", () => {
    expect(() =>
      sanitizeProfileUpdateForRole(false, {
        fullName: "Budi",
        qrisImageUrl: "/api/files/public/qris/a.png",
      })
    ).toThrow(ProfileRuleError);

    expect(() =>
      sanitizeProfileUpdateForRole(false, {
        fullName: "Budi",
        displayName: "Toko Budi",
      })
    ).toThrow(ProfileRuleError);

    const sellerOut = sanitizeProfileUpdateForRole(true, {
      fullName: "Raka",
      displayName: "Lapak Raka",
      qrisImageUrl: "/api/files/public/qris/raka.png",
    });
    expect(sellerOut.sellerPatch?.qrisImageUrl).toBe("/api/files/public/qris/raka.png");
    expect(sellerOut.sellerPatch?.displayName).toBe("Lapak Raka");
  });
});
