"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquare, Plus, Search, ShieldAlert } from "lucide-react";
import { animate, createScope, spring } from "animejs";
import type { SessionUser } from "@/lib/auth";
import { prefersReducedMotion } from "@/lib/motion";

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
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setSearchTerm(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || prefersReducedMotion()) return;

    const scope = createScope({ root: headerRef }).add(() => {
      const activeNav = header.querySelector("[data-nav-active='true']");
      if (activeNav) {
        animate(activeNav, {
          scale: [0.94, 1],
          duration: 240,
          ease: spring({ bounce: 0.25, duration: 240 }),
        });
      }

      const unreadBadge = header.querySelector("[data-unread-badge='true']");
      if (unreadBadge) {
        animate(unreadBadge, {
          scale: [0.85, 1.12, 1],
          duration: 320,
          ease: "outBack(1.5)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [pathname, unreadChatCount]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    router.push(`/${params.toString() ? `?${params.toString()}` : ""}`);
  }

  const navLinkClass = (href: string) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold brutal-interactive ${
      pathname === href
        ? "bg-[#EFF6FF] text-[#2563EB]"
        : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
    }`;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? "shadow-[0_4px_16px_rgba(15,23,42,0.06)]" : ""
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            href="/"
            aria-label="MarketLayo — Beranda"
            className="inline-flex shrink-0 items-center rounded-lg py-0.5 brutal-interactive hover:opacity-90 brutal-press"
          >
            <img
              src="/images/marketlayo-logo-navbar.png"
              alt="MarketLayo — Marketplace Barang Bekas Indralaya"
              width={582}
              height={167}
              className="h-9 w-auto object-contain sm:h-10"
            />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              data-nav-active={pathname === "/" ? "true" : "false"}
              className={navLinkClass("/")}
            >
              Beranda
            </Link>
            <Link
              href="/linimasa"
              data-nav-active={pathname === "/linimasa" ? "true" : "false"}
              className={navLinkClass("/linimasa")}
            >
              Linimasa
            </Link>
            <Link
              href="/sponsor"
              data-nav-active={pathname === "/sponsor" ? "true" : "false"}
              className={navLinkClass("/sponsor")}
            >
              Sponsor
            </Link>
            {user?.isSeller && (
              <Link
                href="/barang-saya"
                data-nav-active={pathname === "/barang-saya" ? "true" : "false"}
                className={navLinkClass("/barang-saya")}
              >
                Barang Saya
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                data-nav-active={pathname.startsWith("/admin") ? "true" : "false"}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-semibold text-[#4338CA] brutal-interactive hover:bg-[#E0E7FF]"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={submitSearch} className="hidden max-w-md flex-1 md:flex">
          <div className="flex w-full items-center overflow-hidden rounded-full border border-[#E2E8F0] bg-[#F8FAFC] transition-all focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/15">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kasur, laptop, buku di Indralaya..."
              className="min-h-[42px] w-full bg-transparent px-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari produk"
              className="flex min-h-[42px] min-w-[44px] cursor-pointer items-center justify-center px-3 text-[#64748B] transition-colors hover:text-[#2563EB]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            aria-label="Inbox Chat"
            className="relative flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#334155] shadow-xs brutal-interactive hover:border-[#CBD5E1] hover:bg-[#F8FAFC] brutal-press"
          >
            <MessageSquare className="h-4 w-4" />
            {unreadChatCount > 0 && (
              <span
                data-unread-badge="true"
                className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-white bg-[#EF4444] px-1 font-mono text-[10px] font-bold text-white"
              >
                {unreadChatCount > 9 ? "9+" : unreadChatCount}
              </span>
            )}
          </Link>

          <Link
            href="/posting/baru"
            className="hidden min-h-[42px] items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm brutal-interactive hover:bg-[#1D4ED8] brutal-press md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Posting
          </Link>

          {user ? (
            <Link
              href="/profil"
              className="inline-flex h-[42px] min-w-[42px] items-center justify-center rounded-full bg-[#0F172A] px-3 text-xs font-semibold text-white shadow-xs brutal-interactive hover:bg-[#1E293B] brutal-press"
              title={user.fullName}
            >
              <span>{user.fullName.slice(0, 2).toUpperCase()}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[42px] items-center rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-xs brutal-interactive hover:bg-[#F8FAFC] brutal-press"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>

      {/* Mobile inline search bar */}
      <form
        onSubmit={submitSearch}
        className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 md:hidden"
      >
        <div className="flex w-full items-center overflow-hidden rounded-full border border-[#E2E8F0] bg-white focus-within:border-[#2563EB]">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari barang bekas Indralaya..."
            className="min-h-[42px] w-full bg-transparent px-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="flex min-h-[42px] min-w-[44px] items-center justify-center text-[#64748B] hover:text-[#2563EB]"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>
    </header>
  );
}
