import React from "react";
import Link from "next/link";
import { ShieldCheck, BookOpen, Receipt, UserCog, Clock, AlertTriangle } from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { LogoutButton } from "./LogoutButton";

export function GeneralUserProfile({
  user,
  locationName,
  sellerApplicationStatus,
  sellerRejectionReason,
  dicariPosts,
  buyerTransactions,
}: {
  user: { id: string; fullName: string; email: string; avatarUrl: string | null };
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
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-black bg-[#FFA552] font-display text-xl font-bold">
              {user.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold md:text-2xl">{user.fullName}</h1>
                <BrutalBadge tone="white">PENGGUNA UMUM</BrutalBadge>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">
                {user.email} • Domisili: {locationName}
              </p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </BrutalCard>

      {/* Seller Registration CTA or Status */}
      {sellerApplicationStatus === "PENDING" ? (
        <div className="border-2 md:border-[2.5px] border-black bg-[#FFD23F] p-5 brutal-shadow-sm">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Clock className="h-5 w-5" />
            Pendaftaran Penjual Kamu Sedang Diverifikasi Admin
          </div>
          <p className="mt-1 text-xs">
            Setelah KTP/KTM disetujui Admin, menu Barang Saya, Analitik Penjual, dan posting DIJUAL
            akan aktif otomatis.
          </p>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-4 border-2 md:border-[2.5px] border-black bg-[#C4B5FD] p-5 sm:flex-row sm:items-center brutal-shadow-md">
          <div>
            <div className="flex items-center gap-2">
              <BrutalBadge tone="yellow">INGIN MULAI BERJUALAN?</BrutalBadge>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold">
              Daftar Menjadi Penjual Terverifikasi
            </h2>
            <p className="mt-1 text-xs text-[#111111]">
              Cukup unggah KTP/KTM privat untuk membuka fitur Barang Saya, QRIS Penjual &amp;
              Dashboard Analitik.
            </p>
            {sellerApplicationStatus === "REJECTED" && sellerRejectionReason && (
              <p className="mt-2 inline-flex items-center gap-1 border border-black bg-[#FF6B6B] px-2 py-1 text-xs font-bold">
                <AlertTriangle className="h-3.5 w-3.5" /> Ditolak sebelumnya: {sellerRejectionReason}
              </p>
            )}
          </div>
          <Link href="/daftar-penjual" className="shrink-0">
            <BrutalButton variant="yellow">
              <ShieldCheck className="h-4 w-4" /> Daftar Penjual →
            </BrutalButton>
          </Link>
        </div>
      )}

      {/* Menu Khusus Pengguna Umum (TANPA Barang Saya / Analitik / QRIS) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link href="/profil/edit">
          <BrutalCard className="flex min-h-[72px] items-center gap-3 p-4 hover:bg-[#FFFDF5]">
            <UserCog className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Edit Profil</p>
              <p className="text-xs text-[#52525B]">Nama &amp; area kos</p>
            </div>
          </BrutalCard>
        </Link>
        <Link href="/transaksi-jasa">
          <BrutalCard className="flex min-h-[72px] items-center gap-3 p-4 hover:bg-[#FFFDF5]">
            <Receipt className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Riwayat Jasa Sponsor</p>
              <p className="text-xs text-[#52525B]">Status pengajuan iklan</p>
            </div>
          </BrutalCard>
        </Link>
        <Link href="/panduan">
          <BrutalCard className="flex min-h-[72px] items-center gap-3 p-4 hover:bg-[#FFFDF5]">
            <BookOpen className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-display text-sm font-bold">Panduan COD Aman</p>
              <p className="text-xs text-[#52525B]">Tips transaksi kampus</p>
            </div>
          </BrutalCard>
        </Link>
      </div>

      {/* Buyer-Side Activity */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
            <h2 className="font-display text-base font-bold">Riwayat Pengajuan Beli (P2P)</h2>
            <span className="font-mono text-xs font-bold">{buyerTransactions.length}</span>
          </div>
          {buyerTransactions.length === 0 ? (
            <p className="mt-4 text-xs text-[#52525B]">
              Belum ada pengajuan beli P2P. Cari barang di Beranda lalu klik Ajukan Beli.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {buyerTransactions.map((tx) => (
                <Link
                  key={tx.id}
                  href={`/barang/${tx.product.slug}`}
                  className="block border-2 border-black bg-[#FFFDF5] p-3 hover:bg-[#F4F1E8]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-bold">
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
                  <p className="mt-1 font-mono text-xs text-[#52525B]">
                    {formatRupiah(tx.product.price)} • {tx.paymentMethod} •{" "}
                    {formatRelativeTimeId(tx.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </BrutalCard>

        <BrutalCard className="p-5">
          <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
            <h2 className="font-display text-base font-bold">Postingan DICARI Saya</h2>
            <Link href="/posting/baru?type=dicari" className="text-xs font-bold underline">
              + Buat DICARI
            </Link>
          </div>
          {dicariPosts.length === 0 ? (
            <p className="mt-4 text-xs text-[#52525B]">
              Belum ada permintaan DICARI yang kamu terbitkan di Linimasa.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {dicariPosts.map((post) => (
                <Link
                  key={post.id}
                  href="/linimasa?type=DICARI"
                  className="block border-2 border-black bg-[#FFFDF5] p-3 hover:bg-[#F4F1E8]"
                >
                  <p className="font-display text-sm font-bold">{post.title}</p>
                  <p className="mt-1 font-mono text-xs text-[#52525B]">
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
