export class ProfileRuleError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ProfileRuleError";
    this.status = status;
  }
}

export interface ProfileUpdatePayload {
  fullName?: string;
  email?: string;
  phoneNumber?: string | null;
  defaultLocationId?: string | null;
  avatarUrl?: string | null;
  displayName?: string;
  codAreaNote?: string;
  qrisImageUrl?: string | null;
}

export function sanitizeProfileUpdateForRole(
  isSeller: boolean,
  input: ProfileUpdatePayload
): {
  userPatch: {
    fullName?: string;
    email?: string;
    phoneNumber?: string | null;
    defaultLocationId?: string | null;
    avatarUrl?: string | null;
  };
  sellerPatch?: {
    displayName?: string;
    codAreaNote?: string;
    qrisImageUrl?: string | null;
  };
} {
  const hasSellerFields =
    input.displayName !== undefined ||
    input.codAreaNote !== undefined ||
    input.qrisImageUrl !== undefined;

  if (!isSeller && hasSellerFields) {
    throw new ProfileRuleError(
      "Pengaturan QRIS dan toko penjual hanya tersedia untuk Penjual Terverifikasi",
      403
    );
  }

  const userPatch: {
    fullName?: string;
    email?: string;
    phoneNumber?: string | null;
    defaultLocationId?: string | null;
    avatarUrl?: string | null;
  } = {};

  if (input.fullName !== undefined) userPatch.fullName = input.fullName.trim();
  if (input.email !== undefined) userPatch.email = input.email.trim().toLowerCase();
  if (input.phoneNumber !== undefined) {
    const trimmedPhone = input.phoneNumber ? input.phoneNumber.trim() : "";
    userPatch.phoneNumber = trimmedPhone.length > 0 ? trimmedPhone : null;
  }
  if (input.defaultLocationId !== undefined) userPatch.defaultLocationId = input.defaultLocationId;
  if (input.avatarUrl !== undefined) userPatch.avatarUrl = input.avatarUrl;

  if (!isSeller) {
    return { userPatch };
  }

  const sellerPatch: {
    displayName?: string;
    codAreaNote?: string;
    qrisImageUrl?: string | null;
  } = {};

  if (input.displayName !== undefined) sellerPatch.displayName = input.displayName.trim();
  if (input.codAreaNote !== undefined) sellerPatch.codAreaNote = input.codAreaNote.trim();
  if (input.qrisImageUrl !== undefined) sellerPatch.qrisImageUrl = input.qrisImageUrl;

  return { userPatch, sellerPatch };
}
