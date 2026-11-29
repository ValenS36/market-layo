import { describe, it, expect } from "vitest";
import {
  resolveSafeStoragePath,
  validateImageFile,
  canAccessPrivateFile,
  StoragePathError,
} from "@/lib/storage";

describe("Storage Security & Private File Authorization", () => {
  it("blocks path traversal and unsafe segments", () => {
    expect(() => resolveSafeStoragePath("private", ["..", ".env"])).toThrow(StoragePathError);
    expect(() =>
      resolveSafeStoragePath("private", ["seller-identities", "u1", "..\\secret.jpg"])
    ).toThrow(StoragePathError);
    expect(() => resolveSafeStoragePath("private", ["seller-identities", "u1", "a\0b.png"])).toThrow(
      StoragePathError
    );
    expect(resolveSafeStoragePath("private", ["seller-identities", "u1", "ktm.png"])).toContain(
      "seller-identities"
    );
  });

  it("validates image magic bytes and rejects oversized or non-image payloads", () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x00]);
    expect(validateImageFile(pngHeader, "image/png").ext).toBe("png");

    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(validateImageFile(jpegHeader, "image/jpeg").ext).toBe("jpg");

    const fakePdf = Buffer.from("%PDF-1.4");
    expect(() => validateImageFile(fakePdf, "image/png")).toThrow();

    const tooBig = Buffer.alloc(3 * 1024 * 1024 + 10);
    tooBig[0] = 0xff;
    tooBig[1] = 0xd8;
    tooBig[2] = 0xff;
    expect(() => validateImageFile(tooBig, "image/jpeg")).toThrow();
  });

  it("allows owner, P2P seller counterparty for payment-proofs, and ADMIN; denies outsiders", async () => {
    const isSellerCounterparty = async (_p: string, uid: string) => uid === "seller_9";
    await expect(
      canAccessPrivateFile({ id: "u_1", role: "USER" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)
    ).resolves.toBe(true);
    await expect(
      canAccessPrivateFile({ id: "u_2", role: "USER" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)
    ).resolves.toBe(false);
    await expect(
      canAccessPrivateFile({ id: "admin_1", role: "ADMIN" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)
    ).resolves.toBe(true);
    await expect(
      canAccessPrivateFile({ id: "seller_9", role: "USER" }, ["payment-proofs", "u_1", "qr.png"], isSellerCounterparty)
    ).resolves.toBe(true);
    await expect(
      canAccessPrivateFile({ id: "seller_other", role: "USER" }, ["payment-proofs", "u_1", "qr.png"], isSellerCounterparty)
    ).resolves.toBe(false);
  });
});
