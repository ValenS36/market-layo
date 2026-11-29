export class TimelineRuleError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "TimelineRuleError";
    this.status = status;
  }
}

export function validateTimelineCreation(input: {
  userId: string;
  isSeller: boolean;
  postType: "DIJUAL" | "DICARI";
  product?: { id: string; userId: string; status: string } | null;
  hasExistingActiveDijualPost: boolean;
}): void {
  if (input.postType === "DICARI") {
    return;
  }

  if (!input.isSeller) {
    throw new TimelineRuleError(
      "Hanya Penjual Terverifikasi yang dapat memposting DIJUAL. Silakan daftar sebagai penjual terlebih dahulu.",
      403
    );
  }

  if (!input.product) {
    throw new TimelineRuleError("Pilih 1 barang TERSEDIA dari Barang Saya untuk diposting.", 400);
  }

  if (input.product.userId !== input.userId) {
    throw new TimelineRuleError("Anda hanya dapat memposting barang milik sendiri.", 403);
  }

  if (input.product.status !== "TERSEDIA") {
    throw new TimelineRuleError("Barang yang sudah TERJUAL atau dihapus tidak dapat dipromosikan di Linimasa.", 409);
  }

  if (input.hasExistingActiveDijualPost) {
    throw new TimelineRuleError(
      "Barang ini sudah memiliki postingan DIJUAL aktif di Linimasa (maks. 1 produk 1 postingan).",
      409
    );
  }
}
