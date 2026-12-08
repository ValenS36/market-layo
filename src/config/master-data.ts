export interface MasterItem {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export const CATEGORIES_MASTER: MasterItem[] = [
  { id: "cat_perabotan", name: "Perabotan Kos", slug: "perabotan-kos", sortOrder: 1 },
  { id: "cat_elektronik", name: "Elektronik & Gadget", slug: "elektronik-gadget", sortOrder: 2 },
  { id: "cat_buku", name: "Buku & Kuliah", slug: "buku-kuliah", sortOrder: 3 },
  { id: "cat_masak", name: "Alat Masak", slug: "alat-masak", sortOrder: 4 },
  { id: "cat_pakaian", name: "Pakaian & Sepatu", slug: "pakaian-sepatu", sortOrder: 5 },
  { id: "cat_kendaraan", name: "Kendaraan & Sepeda", slug: "kendaraan-sepeda", sortOrder: 6 },
  { id: "cat_lainnya", name: "Lainnya", slug: "lainnya", sortOrder: 7 },
];

export const LOCATIONS_MASTER: MasterItem[] = [
  { id: "loc_gang_lampung", name: "Gang Lampung", slug: "gang-lampung", sortOrder: 1 },
  { id: "loc_gang_buntu", name: "Gang Buntu", slug: "gang-buntu", sortOrder: 2 },
  { id: "loc_timbangan", name: "Timbangan", slug: "timbangan", sortOrder: 3 },
  { id: "loc_palem_raya", name: "Palem Raya", slug: "palem-raya", sortOrder: 4 },
  { id: "loc_indralaya_indah", name: "Indralaya Indah", slug: "indralaya-indah", sortOrder: 5 },
  { id: "loc_bukit_lama", name: "Bukit Lama / KM 32", slug: "bukit-lama-km-32", sortOrder: 6 },
  { id: "loc_gerbang_unsri", name: "Dekat Gerbang Unsri", slug: "dekat-gerbang-unsri", sortOrder: 7 },
  { id: "loc_indralaya_utara", name: "Indralaya Utara", slug: "indralaya-utara", sortOrder: 8 },
];

export type ConditionCode = "BARU" | "BEKAS_90" | "BEKAS_80" | "BEKAS_MINUS";

export interface ConditionItem {
  code: ConditionCode;
  label: string;
  shortLabel: string;
}

export const CONDITIONS_MASTER: ConditionItem[] = [
  { code: "BARU", label: "Baru / Belum Dipakai", shortLabel: "Baru" },
  { code: "BEKAS_90", label: "Bekas — 90% (Mulus)", shortLabel: "Bekas 90%" },
  { code: "BEKAS_80", label: "Bekas — 80% (Layak)", shortLabel: "Bekas 80%" },
  { code: "BEKAS_MINUS", label: "Bekas — Minus Ringan", shortLabel: "Minus Ringan" },
];

export function getConditionLabel(code: string): string {
  return CONDITIONS_MASTER.find((c) => c.code === code)?.label ?? code;
}

export function getConditionShortLabel(code: string): string {
  return CONDITIONS_MASTER.find((c) => c.code === code)?.shortLabel ?? code;
}
