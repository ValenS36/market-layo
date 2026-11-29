export function stepCarouselIndex(current: number, total: number, delta: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

export function pickRotatingSponsors<T extends { id: string; rotationWeight: number }>(
  ads: T[],
  count: number,
  seedOffset?: number
): T[] {
  if (ads.length === 0 || count <= 0) return [];
  if (ads.length <= count) return ads.slice(0, count);

  const slot =
    typeof seedOffset === "number"
      ? seedOffset
      : Math.floor(Date.now() / (1000 * 60 * 5)); // rotate every 5 minutes

  const start = ((slot % ads.length) + ads.length) % ads.length;
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(ads[(start + i) % ads.length]);
  }
  return result;
}
