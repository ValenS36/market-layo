import React from "react";
import Link from "next/link";
import { ShieldCheck, BookOpen, Receipt, UserCog, Clock, AlertTriangle } from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { LogoutButton } from "./LogoutButton";
import { AccountInfoSecurityCard } from "./AccountInfoSecurityCard";

export function GeneralUserProfile({
  user,
  locationName,
  sellerApplicationStatus,
  sellerRejectionReason,
  dicariPosts,
  buyerTransactions,
}: {
  user: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    avatarUrl: string | null;
    createdAt: string;
  };
  locationName: string;
  sellerApplicationStatus?: "PENDING" | "APPROVED" | "REJECTED" | null;
  sellerRejectionReason?: string | null;
  dicariPosts: Array<{ id: string; title: string; budgetEstimate: number | null; createdAt: Date }>;
  buyerTransactions: Array<{
    id: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: Date;
    product: { slug: string; title: string; price: number };
  }>;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Identity Header (POV Pengguna Umum) */}
      <BrutalCard className="p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xl font-bold text-white shadow-sm">
              {user.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-[#0F172A] md:text-2xl">{user.fullName}</h1>
                <BrutalBadge tone="white">Pengguna Umum</BrutalBadge>
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                {user.email} • Domisili: {locationName}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/profil/edit">
              <BrutalButton variant="white" size="sm">
                <UserCog className="h-3.5 w-3.5" /> Edit Profil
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
      />

      {/* Seller Registration CTA or Status */}
      {sellerApplicationStatus === "PENDING" ? (
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 brutal-shadow-sm">
          <div className="flex items-center gap-2 text-base font-bold text-[#B45309]">
            <Clock className="h-5 w-5" />
            Pendaftaran Penjual Kamu Sedang Diverifikasi Admin
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#78350F]">
            Setelah KTP/KTM disetujui Admin, menu Barang Saya, Analitik Penjual, dan posting Dijual
            akan aktif otomatis.
          </p>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-md sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                Ingin Mulai Berjualan?
              </span>
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-white">
              Daftar Menjadi Penjual Terverifikasi
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              Cukup unggah KTP/KTM privat untuk membuka fitur Barang Saya, QRIS Penjual &amp;
              Dashboard Analitik.
            </p>
            {sellerApplicationStatus === "REJECTED" && sellerRejectionReason && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#B91C1C]">
                <AlertTriangle className="h-3.5 w-3.5" /> Ditolak sebelumnya: {sellerRejectionReason}
              </p>
            )}
          </div>
          <Link
            href="/daftar-penjual"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm brutal-interactive hover:bg-[#F8FAFC] brutal-hover-lift"
          >
            <ShieldCheck className="h-4 w-4 text-[#2563EB]" /> Daftar Penjual →
          </Link>
        </div>
      )}

      {/* Menu Khusus Pengguna Umum (TANPA Barang Saya / Analitik / QRIS) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link href="/profil/edit">
          <BrutalCard className="flex min-h-[76px] items-center gap-3 p-4 brutal-interactive hover:border-[#BFDBFE] hover:bg-[#F8FAFC]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Edit Profil</p>
              <p className="text-xs text-[#64748B]">Nama, email, telepon &amp; kos</p>
            </div>
          </BrutalCard>
        </Link>
        <Link href="/transaksi-jasa">
          <BrutalCard className="flex min-h-[76px] items-center gap-3 p-4 brutal-interactive hover:border-[#BFDBFE] hover:bg-[#F8FAFC]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4338CA]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Riwayat Jasa Sponsor</p>
              <p className="text-xs text-[#64748B]">Status pengajuan iklan</p>
            </div>
          </BrutalCard>
        </Link>
        <Link href="/panduan">
          <BrutalCard className="flex min-h-[76px] items-center gap-3 p-4 brutal-interactive hover:border-[#BFDBFE] hover:bg-[#F8FAFC]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Panduan COD Aman</p>
              <p className="text-xs text-[#64748B]">Tips transaksi kampus</p>
            </div>
          </BrutalCard>
        </Link>
      </div>

      {/* Buyer-Side Activity */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#0F172A]">Riwayat Pengajuan Beli (P2P)</h2>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-xs font-bold text-[#334155]">
              {buyerTransactions.length}
            </span>
          </div>
          {buyerTransactions.length === 0 ? (
            <p className="mt-4 text-xs text-[#64748B]">
              Belum ada pengajuan beli P2P. Cari barang di Beranda lalu klik Ajukan Beli.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {buyerTransactions.map((tx) => (
                <Link
                  key={tx.id}
                  href={`/barang/${tx.product.slug}`}
                  className="block rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#BFDBFE] hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-[#0F172A]">
                      {tx.product.title}
                    </span>
                    <BrutalBadge
                      tone={
                        tx.paymentStatus === "TERJUAL"
                          ? "mint"
                          : tx.paymentStatus === "DIBATALKAN"
                          ? "coral"
                          : "yellow"
                      }
                    >
                      {tx.paymentStatus}
                    </BrutalBadge>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#64748B]">
                    {formatRupiah(tx.product.price)} • {tx.paymentMethod} •{" "}
                    {formatRelativeTimeId(tx.createdAt)}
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
              href="/posting/baru?type=dicari"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              + Buat Dicari
            </Link>
          </div>
          {dicariPosts.length === 0 ? (
            <p className="mt-4 text-xs text-[#64748B]">
              Belum ada permintaan Dicari yang kamu terbitkan di Linimasa.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {dicariPosts.map((post) => (
                <Link
                  key={post.id}
                  href="/linimasa?type=DICARI"
                  className="block rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#BFDBFE] hover:bg-white"
                >
                  <p className="text-sm font-bold text-[#0F172A]">{post.title}</p>
                  <p className="mt-1 font-mono text-xs text-[#64748B]">
                    {post.budgetEstimate ? formatRupiah(post.budgetEstimate) : "Tanpa batas budget"}{" "}
                    • {formatRelativeTimeId(post.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </BrutalCard>
      </div>
    </div>
  );
}
