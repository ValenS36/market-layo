export type BoostOrSponsorTier = "W1" | "M1" | "M3";
export type AllPackageTier = BoostOrSponsorTier | "ONE_TIME";
export type ServiceKind = "BOOST" | "IKLAN_SPONSOR" | "LENCANA";

export interface TimedPackageDef {
  tier: BoostOrSponsorTier;
  label: string;
  durationDays: number;
  price: number;
}

export const BOOST_PACKAGES: Record<BoostOrSponsorTier, TimedPackageDef> = {
  W1: { tier: "W1", label: "1 Minggu (7 Hari)", durationDays: 7, price: 5000 },
  M1: { tier: "M1", label: "1 Bulan (30 Hari)", durationDays: 30, price: 15000 },
  M3: { tier: "M3", label: "3 Bulan (90 Hari)", durationDays: 90, price: 40000 },
};

export const SPONSOR_PACKAGES: Record<BoostOrSponsorTier, TimedPackageDef> = {
  W1: { tier: "W1", label: "1 Minggu (7 Hari)", durationDays: 7, price: 45000 },
  M1: { tier: "M1", label: "1 Bulan (30 Hari)", durationDays: 30, price: 150000 },
  M3: { tier: "M3", label: "3 Bulan (90 Hari)", durationDays: 90, price: 405000 },
};

export const BADGE_PACKAGE = {
  tier: "ONE_TIME" as const,
  label: "Sekali Bayar Permanen",
  price: 15000,
};

export function getServicePrice(
  serviceType: ServiceKind,
  packageTier: AllPackageTier
): number {
  if (serviceType === "LENCANA") {
    if (packageTier !== "ONE_TIME") {
      throw new Error("LENCANA hanya mendukung paket ONE_TIME");
    }
    return BADGE_PACKAGE.price;
  }

  if (packageTier === "ONE_TIME") {
    throw new Error(`${serviceType} tidak mendukung paket ONE_TIME`);
  }

  if (serviceType === "BOOST") {
    return BOOST_PACKAGES[packageTier].price;
  }

  if (serviceType === "IKLAN_SPONSOR") {
    return SPONSOR_PACKAGES[packageTier].price;
  }

  throw new Error(`Tipe layanan tidak dikenal: ${serviceType}`);
}

export function getPackageDurationDays(tier: BoostOrSponsorTier): number {
  return BOOST_PACKAGES[tier].durationDays;
}
