import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid").toLowerCase(),
  password: z.string().min(6, "Kata sandi minimal 6 karakter").max(100),
  defaultLocationId: z.string().trim().min(1, "Pilih area kos / domisili Indralaya"),
  agreeRules: z.boolean().refine((v) => v === true, {
    message: "Wajib menyetujui aturan komunitas MarketLayo",
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const sellerRegisterSchema = z.object({
  displayName: z.string().trim().min(2, "Nama tampilan penjual minimal 2 karakter").max(80),
  codAreaNote: z.string().trim().min(3, "Area COD utama wajib diisi").max(160),
  identityDocPath: z.string().trim().min(1, "Foto KTP atau KTM wajib diunggah secara privat"),
  qrisImageUrl: z.string().trim().optional().nullable(),
  agreeSellerRules: z.boolean().refine((v) => v === true, {
    message: "Wajib menyetujui aturan penjual dan transaksi non-escrow",
  }),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, "Token reset tidak valid"),
  newPassword: z.string().min(6, "Kata sandi baru minimal 6 karakter").max(100),
});
