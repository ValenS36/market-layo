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
import { AccountInfoSecurityCard } from "./AccountInfoSecurityCard";

export function SellerProfileDashboard({
  user,
  sellerProfile,
  locationName,
  incomingP2P,
  productStats,
  dicariPosts,
  buyerTransactions,
}: {
  user: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    createdAt: string;
  };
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
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xl font-bold text-white shadow-sm">
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-[#0F172A] md:text-2xl">{displayName}</h1>
                <BrutalBadge tone="mint">Penjual Terverifikasi KTP</BrutalBadge>
                {sellerProfile?.hasPaidBadge && (
                  <BrutalBadge tone="sky">
                    <BadgeCheck className="h-3.5 w-3.5" /> ✓ Terverifikasi
                  </BrutalBadge>
                )}
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                {user.email} • Area COD: {sellerProfile?.codAreaNote || locationName}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs font-semibold">
                <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[#047857]">
                  {productStats.tersedia} Tersedia
                </span>
                <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-0.5 text-[#475569]">
                  {productStats.terjual} Terjual
                </span>
                <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[#1D4ED8]">
                  {productStats.boosted} Boost Aktif
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/profil/edit">
              <BrutalButton variant="orange" size="sm">
                <Settings className="h-3.5 w-3.5" /> Edit Profil
              </BrutalButton>
            </Link>
            <Link href={`/penjual/${user.id}`}>
              <BrutalButton variant="white" size="sm">
                Lihat Toko Publik
              </BrutalButton>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </BrutalCard>

      {/* Account Information & Password Security Card */}
      <AccountInfoSecurityCard
        fullName={user.fullName}
        email={user.email}
        phoneNumber={user.phoneNumber}
        locationName={locationName}
        createdAt={user.createdAt}
        sellerDisplayName={sellerProfile?.displayName}
        sellerCodAreaNote={sellerProfile?.codAreaNote}
      />

      {/* P2P Incoming Transaction Notification Banner */}
      {incomingP2P.length > 0 && (
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-5 brutal-shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-xs">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="text-base font-bold text-[#0F172A] md:text-lg">
                  {incomingP2P.length} User Ingin Transaksi P2P!
                </p>
                <p className="text-xs leading-relaxed text-[#334155]">
                  Ada pembeli yang memilih COD / mengunggah bukti QRIS untuk barangmu. Cek mutasi
                  atau selesaikan COD lalu klik <strong>Konfirmasi Terjual</strong> atau{" "}
                  <strong>Transaksi Batal</strong>.
                </p>
              </div>
            </div>
            <Link href="/barang-saya" className="shrink-0">
              <BrutalButton variant="yellow">Proses di Barang Saya →</BrutalButton>
            </Link>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {incomingP2P.slice(0, 4).map((tx) => (
              <div key={tx.id} className="rounded-xl border border-[#BFDBFE] bg-white p-3 text-xs">
                <p className="font-bold text-[#0F172A]">{tx.product.title}</p>
                <p className="mt-0.5 font-mono text-[#475569]">
                  Pembeli: {tx.buyer.fullName} • {tx.paymentMethod} •{" "}
                  <span className="font-bold text-[#2563EB]">{tx.paymentStatus}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seller Control Menu Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/barang-saya">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#A7F3D0] hover:bg-[#ECFDF5]/40">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Kelola Barang Saya</p>
              <p className="text-xs text-[#64748B]">Konfirmasi P2P, status, Boost &amp; edit</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/barang-saya/tambah">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/40">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Tambah Barang Katalog</p>
              <p className="text-xs text-[#64748B]">Unggah hingga 8 foto terkompresi</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/analitik">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#C7D2FE] hover:bg-[#EEF2FF]/40">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4338CA]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Analitik Penjual</p>
              <p className="text-xs text-[#64748B]">Views, minat chat &amp; omzet 7/30 hari</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/edit">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#CBD5E1] hover:bg-[#F8FAFC]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#334155]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Edit Profil &amp; QRIS Pribadi</p>
              <p className="text-xs text-[#64748B]">Atur area COD &amp; gambar QRIS bayar</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/profil/verifikasi">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#BAE6FD] hover:bg-[#F0F9FF]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
              <BadgeCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {sellerProfile?.hasPaidBadge
                  ? "Lencana Terverifikasi (Aktif)"
                  : "Ajukan Lencana (Rp15.000)"}
              </p>
              <p className="text-xs text-[#64748B]">Sekali bayar aktif permanen</p>
            </div>
          </BrutalCard>
        </Link>

        <Link href="/transaksi-jasa">
          <BrutalCard className="flex min-h-[86px] items-center gap-3.5 p-4 brutal-interactive hover:border-[#CBD5E1] hover:bg-[#F8FAFC]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Riwayat Pembayaran Jasa</p>
              <p className="text-xs text-[#64748B]">Boost, Sponsor &amp; Lencana</p>
            </div>
          </BrutalCard>
        </Link>
      </div>

      {/* Buyer-side history for verified sellers too */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#0F172A]">Aktivitas Beli P2P Saya</h2>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-xs font-bold text-[#334155]">
              {buyerTransactions.length}
            </span>
          </div>
          {buyerTransactions.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">Belum ada pengajuan beli dari akun ini.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {buyerTransactions.slice(0, 4).map((tx) => (
                <Link
                  key={tx.id}
                  href={`/barang/${tx.product.slug}`}
                  className="block rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs transition-colors hover:border-[#BFDBFE] hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0F172A]">{tx.product.title}</span>
                    <BrutalBadge tone="yellow">{tx.paymentStatus}</BrutalBadge>
                  </div>
                  <p className="mt-1 font-mono text-[#64748B]">
                    {formatRupiah(tx.product.price)} • {formatRelativeTimeId(tx.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </BrutalCard>

        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#0F172A]">Postingan Dicari Saya</h2>
            <Link
              href="/panduan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" /> Panduan COD
            </Link>
          </div>
          {dicariPosts.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">Belum ada postingan Dicari dari akun ini.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {dicariPosts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
                >
                  <p className="font-bold text-[#0F172A]">{p.title}</p>
                  <p className="mt-0.5 font-mono text-[#64748B]">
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
