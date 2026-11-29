import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  Package,
  Plus,
  Receipt,
  Settings,
} from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { LogoutButton } from "./LogoutButton";

export function SellerProfileDashboard({
  user,
  sellerProfile,
  locationName,
  incomingP2P,
  productStats,
  dicariPosts,
  buyerTransactions,
}: {
  user: { id: string; fullName: string; email: string };
  sellerProfile: { displayName: string; codAreaNote: string; hasPaidBadge: boolean } | null;
  locationName: string;
  incomingP2P: Array<{
    id: string;
    paymentMethod: string;
    paymentStatus: string;
    buyerNote: string | null;
    createdAt: Date;
    buyer: { fullName: string };
    product: { id: string; title: string; price: number };
  }>;
  productStats: { tersedia: number; terjual: number; boosted: number };
  dicariPosts: Array<{ id: string; title: string; budgetEstimate: number | null; createdAt: Date }>;
  buyerTransactions: Array<{
    id: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: Date;
    product: { slug: string; title: string; price: number };
  }>;
}) {
  const displayName = sellerProfile?.displayName || user.fullName;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Seller Identity Card */}
      <BrutalCard className="p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-black bg-[#74B9FF] font-display text-xl font-bold">
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold md:text-2xl">{displayName}</h1>
                <BrutalBadge tone="mint">PENJUAL TERVERIFIKASI KTP</BrutalBadge>
                {sellerProfile?.hasPaidBadge && (
                  <BrutalBadge tone="sky">
                    <BadgeCheck className="h-3.5 w-3.5" /> ✓ TERVERIFIKASI
                  </BrutalBadge>
                )}
              </div>
              <p className="mt-1 text-xs text-[#52525B]">
                {user.email} • Area COD: {sellerProfile?.codAreaNote || locationName}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs font-bold">
                <span className="border border-black bg-[#88D498]/40 px-2 py-0.5">
                  {productStats.tersedia} Tersedia
                </span>
                <span className="border border-black bg-[#D4D4D8] px-2 py-0.5">
                  {productStats.terjual} Terjual
                </span>
                <span className="border border-black bg-[#FFD23F] px-2 py-0.5">
                  {productStats.boosted} Boost Aktif
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href={`/penjual/${user.id}`}>
              <BrutalButton variant="white" size="sm">
                Lihat Toko Publik
              </BrutalButton>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </BrutalCard>

      {/* P2P Incoming Transaction Notification Banner */}
      {incomingP2P.length > 0 && (
        <div className="border-[2.5px] border-black bg-[#FFD23F] p-4 md:p-5 brutal-shadow-md">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-black bg-white">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-base font-bold md:text-lg">
                  {incomingP2P.length} USER INGIN TRANSAKSI P2P!
                </p>
                <p className="text-xs font-medium text-[#111111]">
                  Ada pembeli yang memilih COD / mengunggah bukti QRIS untuk barangmu. Cek mutasi
                  atau selesaikan COD lalu klik <strong>Konfirmasi Terjual</strong> atau{" "}
                  <strong>Transaksi Batal</strong>.
                </p>
              </div>
            </div>
            <Link href="/barang-saya" className="shrink-0">
              <BrutalButton variant="white">Proses di Barang Saya →</BrutalButton>
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {incomingP2P.slice(0, 4).map((tx) => (
              <div key={tx.id} className="border-2 border-black bg-white p-3 text-xs">
                <p className="font-display font-bold">{tx.product.title}</p>
                <p className="mt-0.5 font-mono">
                  Pembeli: {tx.buyer.fullName} • {tx.paymentMethod} •{" "}
                  <span className="font-bold">{tx.paymentStatus}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seller Control Menu Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/barang-saya">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 bg-[#88D498]/30 p-4 hover:bg-[#88D498]/50">
            <Package className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Kelola Barang Saya</p>
              <p className="text-xs text-[#52525B]">Konfirmasi P2P, status, Boost &amp; edit</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/barang-saya/tambah">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 bg-[#FFD23F]/40 p-4 hover:bg-[#FFD23F]/60">
            <Plus className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Tambah Barang Katalog</p>
              <p className="text-xs text-[#52525B]">Unggah hingga 8 foto terkompresi</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/analitik">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 bg-[#C4B5FD]/40 p-4 hover:bg-[#C4B5FD]/60">
            <BarChart3 className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Analitik Penjual</p>
              <p className="text-xs text-[#52525B]">Views, minat chat &amp; omzet 7/30 hari</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/edit">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 p-4 hover:bg-[#FFFDF5]">
            <Settings className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Edit Profil &amp; QRIS Pribadi</p>
              <p className="text-xs text-[#52525B]">Atur area COD &amp; gambar QRIS bayar</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/verifikasi">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 bg-[#74B9FF]/30 p-4 hover:bg-[#74B9FF]/50">
            <BadgeCheck className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">
                {sellerProfile?.hasPaidBadge
                  ? "Lencana Terverifikasi (Aktif)"
                  : "Ajukan Lencana (Rp15.000)"}
              </p>
              <p className="text-xs text-[#52525B]">Sekali bayar aktif permanen</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/transaksi-jasa">
          <BrutalCard className="flex min-h-[84px] items-center gap-3 p-4 hover:bg-[#FFFDF5]">
            <Receipt className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Riwayat Pembayaran Jasa</p>
              <p className="text-xs text-[#52525B]">Boost, Sponsor &amp; Lencana</p>
            </div>
          </BrutalCard>
        </Link>
      </div>

      {/* Buyer-side history for verified sellers too */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
            <h2 className="font-display text-base font-bold">Aktivitas Beli P2P Saya</h2>
            <span className="font-mono text-xs font-bold">{buyerTransactions.length}</span>
          </div>
          {buyerTransactions.length === 0 ? (
            <p className="mt-3 text-xs text-[#52525B]">Belum ada pengajuan beli dari akun ini.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {buyerTransactions.slice(0, 4).map((tx) => (
                <Link
                  key={tx.id}
                  href={`/barang/${tx.product.slug}`}
                  className="block border-2 border-black bg-[#FFFDF5] p-2.5 text-xs hover:bg-[#F4F1E8]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{tx.product.title}</span>
                    <BrutalBadge tone="yellow">{tx.paymentStatus}</BrutalBadge>
                  </div>
                  <p className="mt-0.5 font-mono text-[#52525B]">
                    {formatRupiah(tx.product.price)} • {formatRelativeTimeId(tx.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </BrutalCard>

        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
            <h2 className="font-display text-base font-bold">Postingan DICARI Saya</h2>
            <Link href="/panduan" className="inline-flex items-center gap-1 text-xs font-bold underline">
              <BookOpen className="h-3.5 w-3.5" /> Panduan COD
            </Link>
          </div>
          {dicariPosts.length === 0 ? (
            <p className="mt-3 text-xs text-[#52525B]">Belum ada postingan DICARI dari akun ini.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {dicariPosts.slice(0, 4).map((p) => (
                <div key={p.id} className="border-2 border-black bg-[#FFFDF5] p-2.5 text-xs">
                  <p className="font-bold">{p.title}</p>
                  <p className="mt-0.5 font-mono text-[#52525B]">
                    {p.budgetEstimate ? formatRupiah(p.budgetEstimate) : "Budget fleksibel"} •{" "}
                    {formatRelativeTimeId(p.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </BrutalCard>
      </div>
    </div>
  );
}
