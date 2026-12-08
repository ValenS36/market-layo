"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BarChart3, Eye, MessageSquare, ShoppingBag, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { SellerAnalyticsSummary } from "@/lib/services/analytics";
import { formatRupiah } from "@/lib/format";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export function SellerAnalyticsClient({
  summary7,
  summary30,
}: {
  summary7: SellerAnalyticsSummary;
  summary30: SellerAnalyticsSummary;
}) {
  const router = useRouter();
  const [range, setRange] = useState<7 | 30>(7);
  const [busyId, setBusyId] = useState<string | null>(null);
  const current = range === 7 ? summary7 : summary30;

  async function markProductSold(productId: string) {
    setBusyId(productId);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusToggle: "TERJUAL" }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/profil"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-4 w-4" /> Profil
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard Analitik Penjual</h1>
            <p className="text-xs text-[#64748B]">
              Pantau tayangan produk, minat chat pembeli, &amp; estimasi omzet P2P.
            </p>
          </div>
        </div>

        <div className="flex gap-1 rounded-full border border-[#E2E8F0] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setRange(7)}
            className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
              range === 7 ? "bg-[#2563EB] text-white shadow-xs" : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            7 Hari Terakhir
          </button>
          <button
            type="button"
            onClick={() => setRange(30)}
            className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
              range === 30 ? "bg-[#2563EB] text-white shadow-xs" : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            30 Hari Terakhir
          </button>
        </div>
      </div>

      {/* 4 Clean KPI Cards */}
      <StaggerGrid animKey="seller-analytics-kpi" className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 md:gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 brutal-shadow-sm">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Total Dilihat</span>
            <Eye className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A] md:text-3xl">
            <AnimatedNumber value={current.kpi.totalViews} />
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Pengunjung unik {range} hari</p>
        </div>

        <div className="rounded-2xl border border-[#2563EB] bg-[#2563EB] p-4 text-white brutal-shadow-md">
          <div className="flex items-center justify-between text-white/90">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Minat Chat</span>
            <MessageSquare className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold md:text-3xl">
            <AnimatedNumber value={current.kpi.totalChats} />
          </p>
          <p className="mt-1 text-xs text-white/80">Ruang negosiasi dibuka</p>
        </div>

        <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 brutal-shadow-sm">
          <div className="flex items-center justify-between text-[#047857]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Terjual (P2P)</span>
            <ShoppingBag className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#065F46] md:text-3xl">
            <AnimatedNumber value={current.kpi.completedSales} />
          </p>
          <p className="mt-1 text-xs text-[#047857]">Transaksi dikonfirmasi</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 brutal-shadow-sm">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Estimasi Omzet</span>
            <TrendingUp className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-[#0F172A] md:text-2xl">
            <AnimatedNumber value={current.kpi.estimatedRevenue} format="rupiah" />
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Dari barang terkonfirmasi</p>
        </div>
      </StaggerGrid>

      {/* Clean Trend Chart */}
      <BrutalCard className="p-5 md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-bold text-[#0F172A]">
              Tren Kunjungan Produk ({range} Hari)
            </h2>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={current.dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#0F172A",
                }}
              />
              <Bar
                dataKey="views"
                name="Dilihat"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </BrutalCard>

      {/* Per-Product Table */}
      <BrutalCard className="overflow-x-auto p-5 md:p-6">
        <h2 className="mb-4 text-lg font-bold text-[#0F172A]">Performa per Produk</h2>
        {current.perProduct.length === 0 ? (
          <p className="text-sm text-[#64748B]">Belum ada produk untuk dianalisis.</p>
        ) : (
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <th className="p-3">Produk</th>
                <th className="p-3">Status</th>
                <th className="p-3 font-mono">Dilihat</th>
                <th className="p-3 font-mono">Chat</th>
                <th className="p-3 font-mono">Konfirmasi P2P</th>
                <th className="p-3 font-mono">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {current.perProduct.map((p) => (
                <tr key={p.id} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]/60">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.thumbnailUrl || "/images/seed/kasur-1.jpg"}
                        alt={p.title}
                        className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#0F172A]">{p.title}</p>
                        <p className="font-mono text-xs text-[#64748B]">{formatRupiah(p.price)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      <BrutalBadge tone={p.status === "TERJUAL" ? "concrete" : "mint"}>
                        {p.status}
                      </BrutalBadge>
                      {p.isPromoted && <BrutalBadge tone="sky">Boost</BrutalBadge>}
                    </div>
                  </td>
                  <td className="p-3 font-mono font-bold text-[#0F172A]">{p.views}</td>
                  <td className="p-3 font-mono font-bold text-[#0F172A]">{p.chats}</td>
                  <td className="p-3 font-mono font-bold text-[#0F172A]">{p.sales}</td>
                  <td className="p-3">
                    {p.status === "TERSEDIA" ? (
                      <div className="flex flex-wrap gap-1.5">
                        <Link href={`/barang-saya/${p.id}/promosi`}>
                          <BrutalButton variant="yellow" size="sm">
                            Promosikan
                          </BrutalButton>
                        </Link>
                        <BrutalButton
                          type="button"
                          variant="white"
                          size="sm"
                          disabled={busyId === p.id}
                          onClick={() => markProductSold(p.id)}
                        >
                          Tandai Terjual
                        </BrutalButton>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[#64748B]">Selesai</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </BrutalCard>
    </div>
  );
}
