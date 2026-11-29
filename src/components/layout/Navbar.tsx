"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquare, Plus, Search, ShieldAlert } from "lucide-react";
import type { SessionUser } from "@/lib/auth";

export function Navbar({
  user,
  unreadChatCount = 0,
  initialQuery = "",
}: {
  user: SessionUser | null;
  unreadChatCount?: number;
  initialQuery?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    router.push(`/${params.toString() ? `?${params.toString()}` : ""}`);
  }

  const navLinkClass = (href: string) =>
    `px-2.5 py-1.5 text-sm font-bold transition-colors ${
      pathname === href
        ? "bg-[#FFD23F] border-2 border-black"
        : "hover:bg-[#F4F1E8] border-2 border-transparent"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-[2.5px] border-black bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center border-2 border-black bg-[#FFD23F] px-3 py-1 font-display text-base font-bold tracking-tight brutal-shadow-sm brutal-press md:text-lg"
          >
            MARKETLAYO
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/" className={navLinkClass("/")}>
              Beranda
            </Link>
            <Link href="/linimasa" className={navLinkClass("/linimasa")}>
              Linimasa
            </Link>
            <Link href="/sponsor" className={navLinkClass("/sponsor")}>
              Sponsor
            </Link>
            {user?.isSeller && (
              <Link href="/barang-saya" className={navLinkClass("/barang-saya")}>
                Barang Saya
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 border-2 border-black bg-[#C4B5FD] px-2.5 py-1.5 text-xs font-bold"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={submitSearch} className="hidden max-w-md flex-1 md:flex">
          <div className="flex w-full border-2 border-black bg-[#FFFDF5] focus-within:shadow-[3px_3px_0px_#000]">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kasur, laptop, buku di Indralaya..."
              className="min-h-[44px] w-full bg-transparent px-3 text-sm text-black placeholder:text-[#52525B] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari produk"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-l-2 border-black bg-[#FFD23F] px-3 font-bold"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            aria-label="Inbox Chat"
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white brutal-shadow-sm brutal-press"
          >
            <MessageSquare className="h-5 w-5" />
            {unreadChatCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center border-2 border-black bg-[#FF6B6B] px-1 font-mono text-[10px] font-bold">
                {unreadChatCount > 9 ? "9+" : unreadChatCount}
              </span>
            )}
          </Link>

          <Link
            href="/posting/baru"
            className="hidden min-h-[44px] items-center gap-1.5 border-2 border-black bg-[#FFD23F] px-3.5 py-2 font-display text-sm font-bold brutal-shadow-sm brutal-press md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            POSTING
          </Link>

          {user ? (
            <Link
              href="/profil"
              className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-[#74B9FF] px-3 py-1.5 font-display text-xs font-bold brutal-shadow-sm brutal-press"
              title={user.fullName}
            >
              <span>{user.fullName.slice(0, 2).toUpperCase()}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold brutal-shadow-sm brutal-press"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>

      {/* Mobile inline search bar */}
      <form onSubmit={submitSearch} className="border-t-2 border-black bg-[#FFFDF5] px-4 py-2 md:hidden">
        <div className="flex w-full border-2 border-black bg-white">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari barang bekas Indralaya..."
            className="min-h-[44px] w-full bg-transparent px-3 text-sm focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center border-l-2 border-black bg-[#FFD23F]"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>
    </header>
  );
}
