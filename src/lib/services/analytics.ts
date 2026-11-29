export interface SellerAnalyticsSummary {
  kpi: {
    totalViews: number;
    totalChats: number;
    completedSales: number;
    estimatedRevenue: number;
  };
  dailySeries: Array<{
    date: string;
    label: string;
    views: number;
    sales: number;
  }>;
  perProduct: Array<{
    id: string;
    title: string;
    price: number;
    status: string;
    isPromoted: boolean;
    thumbnailUrl: string | null;
    views: number;
    chats: number;
    sales: number;
  }>;
}

export function buildSellerAnalyticsSummary(params: {
  rangeDays: 7 | 30;
  now?: Date;
  products: Array<{
    id: string;
    title: string;
    price: number;
    status: string;
    isPromoted: boolean;
    thumbnailUrl: string | null;
  }>;
  views: Array<{ productId: string; viewedDate: string }>;
  chats: Array<{ productId: string | null; createdAt?: Date }>;
  completedTxs: Array<{ productId: string; amount: number; confirmedAt: Date }>;
}): SellerAnalyticsSummary {
  const now = params.now || new Date();
  const buckets = new Map<string, { date: string; label: string; views: number; sales: number }>();

  for (let i = params.rangeDays - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const label = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
    buckets.set(iso, { date: iso, label, views: 0, sales: 0 });
  }

  const viewsByProduct = new Map<string, number>();
  let totalViewsInRange = 0;

  for (const v of params.views) {
    const bucket = buckets.get(v.viewedDate);
    if (bucket) {
      bucket.views += 1;
      totalViewsInRange += 1;
      viewsByProduct.set(v.productId, (viewsByProduct.get(v.productId) || 0) + 1);
    }
  }

  const chatsByProduct = new Map<string, number>();
  let totalChatsInRange = 0;
  for (const c of params.chats) {
    if (!c.productId) continue;
    if (c.createdAt) {
      const iso = c.createdAt.toISOString().slice(0, 10);
      if (!buckets.has(iso)) continue;
    }
    totalChatsInRange += 1;
    chatsByProduct.set(c.productId, (chatsByProduct.get(c.productId) || 0) + 1);
  }

  const salesByProduct = new Map<string, number>();
  let estimatedRevenue = 0;
  let completedSales = 0;
  for (const tx of params.completedTxs) {
    const iso = tx.confirmedAt.toISOString().slice(0, 10);
    const bucket = buckets.get(iso);
    if (!bucket) continue;
    bucket.sales += 1;
    completedSales += 1;
    estimatedRevenue += tx.amount;
    salesByProduct.set(tx.productId, (salesByProduct.get(tx.productId) || 0) + 1);
  }

  const perProduct = params.products.map((p) => ({
    ...p,
    views: viewsByProduct.get(p.id) || 0,
    chats: chatsByProduct.get(p.id) || 0,
    sales: salesByProduct.get(p.id) || 0,
  }));

  return {
    kpi: {
      totalViews: totalViewsInRange,
      totalChats: totalChatsInRange,
      completedSales,
      estimatedRevenue,
    },
    dailySeries: Array.from(buckets.values()),
    perProduct,
  };
}
