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
            className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3 text-sm font-bold brutal-shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Profil
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold">Dashboard Analitik Penjual</h1>
            <p className="text-xs text-[#52525B]">
              Pantau tayangan produk, minat chat pembeli, &amp; estimasi omzet P2P.
            </p>
          </div>
        </div>

        <div className="flex border-2 border-black bg-white">
          <button
            type="button"
            onClick={() => setRange(7)}
            className={`min-h-[44px] cursor-pointer border-r-2 border-black px-4 text-xs font-bold ${
              range === 7 ? "bg-[#FFD23F]" : "hover:bg-[#F4F1E8]"
            }`}
          >
            7 Hari Terakhir
          </button>
          <button
            type="button"
            onClick={() => setRange(30)}
            className={`min-h-[44px] cursor-pointer px-4 text-xs font-bold ${
              range === 30 ? "bg-[#FFD23F]" : "hover:bg-[#F4F1E8]"
            }`}
          >
            30 Hari Terakhir
          </button>
        </div>
      </div>

      {/* 4 Colored Neo-Brutalism KPI Cards */}
      <StaggerGrid animKey="seller-analytics-kpi" className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-4">
        <div className="border-2 md:border-[2.5px] border-black bg-[#C4B5FD] p-4 brutal-shadow-sm md:brutal-shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase">TOTAL DILIHAT</span>
            <Eye className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold md:text-3xl">
            <AnimatedNumber value={current.kpi.totalViews} />
          </p>
          <p className="mt-1 text-xs text-[#111111]">Pengunjung unik {range} hari</p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#74B9FF] p-4 brutal-shadow-sm md:brutal-shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase">MINAT CHAT</span>
            <MessageSquare className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold md:text-3xl">
            <AnimatedNumber value={current.kpi.totalChats} />
          </p>
          <p className="mt-1 text-xs text-[#111111]">Ruang negosiasi dibuka</p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#88D498] p-4 brutal-shadow-sm md:brutal-shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase">TERJUAL (P2P)</span>
            <ShoppingBag className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold md:text-3xl">
            <AnimatedNumber value={current.kpi.completedSales} />
          </p>
          <p className="mt-1 text-xs text-[#111111]">Transaksi dikonfirmasi</p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#FFD23F] p-4 brutal-shadow-sm md:brutal-shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase">ESTIMASI OMZET</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold md:text-2xl">
            <AnimatedNumber value={current.kpi.estimatedRevenue} format="rupiah" />
          </p>
          <p className="mt-1 text-xs text-[#111111]">Dari barang terkonfirmasi</p>
        </div>
      </StaggerGrid>

      {/* Neo-Brutalism Trend Chart */}
      <BrutalCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold">
              Tren Kunjungan Produk ({range} Hari)
            </h2>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={current.dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D8" />
              <XAxis dataKey="label" tick={{ fill: "#000000", fontSize: 11, fontWeight: 700 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#000000", fontSize: 11, fontWeight: 700 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFDF5",
                  border: "2px solid #000000",
                  boxShadow: "3px 3px 0px #000000",
                  fontSize: "12px",
                  fontWeight: 700,
                }}
              />
              <Bar
                dataKey="views"
                name="Dilihat"
                fill="#FFD23F"
                stroke="#000000"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </BrutalCard>

      {/* Per-Product Table */}
      <BrutalCard className="overflow-x-auto p-5">
        <h2 className="mb-4 font-display text-lg font-bold">Performa per Produk</h2>
        {current.perProduct.length === 0 ? (
          <p className="text-sm text-[#52525B]">Belum ada produk untuk dianalisis.</p>
        ) : (
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-black bg-[#F4F1E8] font-display text-xs uppercase">
                <th className="p-2.5">Produk</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 font-mono">Dilihat</th>
                <th className="p-2.5 font-mono">Chat</th>
                <th className="p-2.5 font-mono">Konfirmasi P2P</th>
                <th className="p-2.5 font-mono">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {current.perProduct.map((p) => (
                <tr key={p.id} className="border-b border-black/20">
                  <td className="p-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.thumbnailUrl || "/images/seed/kasur-1.jpg"}
                        alt={p.title}
                        className="h-11 w-11 shrink-0 border-2 border-black object-cover"
                      />
                      <div>
                        <p className="font-display font-bold">{p.title}</p>
                        <p className="font-mono text-xs text-[#52525B]">{formatRupiah(p.price)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-2.5">
                    <div className="flex flex-wrap gap-1">
                      <BrutalBadge tone={p.status === "TERJUAL" ? "concrete" : "mint"}>
                        {p.status}
                      </BrutalBadge>
                      {p.isPromoted && <BrutalBadge tone="yellow">BOOST</BrutalBadge>}
                    </div>
                  </td>
                  <td className="p-2.5 font-mono font-bold">{p.views}</td>
                  <td className="p-2.5 font-mono font-bold">{p.chats}</td>
                  <td className="p-2.5 font-mono font-bold">{p.sales}</td>
                  <td className="p-2.5">
                    {p.status === "TERSEDIA" ? (
                      <div className="flex flex-wrap gap-1.5">
                        <Link href={`/barang-saya/${p.id}/promosi`}>
                          <BrutalButton variant="yellow" size="sm">
                            Promosikan
                          </BrutalButton>
                        </Link>
                        <BrutalButton
                          type="button"
                          variant="concrete"
                          size="sm"
                          disabled={busyId === p.id}
                          onClick={() => markProductSold(p.id)}
                        >
                          Tandai Terjual
                        </BrutalButton>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-[#52525B]">Selesai</span>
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
