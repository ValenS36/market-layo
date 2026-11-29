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
    `px-2.5 py-1.5 text-sm font-bold brutal-interactive ${
      pathname === href
        ? "bg-white text-black border-2 border-black brutal-shadow-sm"
        : "text-black border-2 border-transparent hover:border-black hover:bg-[#FFFDF5]"
    }`;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b-[2.5px] border-black bg-[#FF8A1F] transition-shadow duration-150 ${
        scrolled ? "shadow-[0_4px_0px_#000000]" : ""
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center border-2 border-black bg-[#111111] px-3 py-1 font-display text-base font-bold tracking-tight text-[#FFD23F] shadow-[3px_3px_0px_#FFFDF5] brutal-interactive brutal-hover-lift brutal-press md:text-lg"
          >
            MARKETLAYO
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex">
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
                className="inline-flex items-center gap-1 border-2 border-black bg-[#C4B5FD] px-2.5 py-1.5 text-xs font-bold text-black brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={submitSearch} className="hidden max-w-md flex-1 md:flex">
          <div className="flex w-full border-2 border-black bg-white brutal-shadow-sm transition-shadow focus-within:shadow-[4px_4px_0px_#000]">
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
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-l-2 border-black bg-[#111111] px-3 font-bold text-[#FFD23F] transition-colors hover:bg-[#27272A]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            aria-label="Inbox Chat"
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white text-black brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
          >
            <MessageSquare className="h-5 w-5" />
            {unreadChatCount > 0 && (
              <span
                data-unread-badge="true"
                className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center border-2 border-white bg-[#111111] px-1 font-mono text-[10px] font-bold text-[#FFD23F]"
              >
                {unreadChatCount > 9 ? "9+" : unreadChatCount}
              </span>
            )}
          </Link>

          <Link
            href="/posting/baru"
            className="hidden min-h-[44px] items-center gap-1.5 border-2 border-black bg-[#88D498] px-3.5 py-2 font-display text-sm font-bold text-black hover:bg-[#77c988] brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            POSTING
          </Link>

          {user ? (
            <Link
              href="/profil"
              className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-[#74B9FF] px-3 py-1.5 font-display text-xs font-bold text-black hover:bg-[#5caaf7] brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
              title={user.fullName}
            >
              <span>{user.fullName.slice(0, 2).toUpperCase()}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold text-black hover:bg-[#FFFDF5] brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>

      {/* Mobile inline search bar */}
      <form
        onSubmit={submitSearch}
        className="border-t-2 border-black bg-[#FF9D42] px-4 py-2 md:hidden"
      >
        <div className="flex w-full border-2 border-black bg-white">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari barang bekas Indralaya..."
            className="min-h-[44px] w-full bg-transparent px-3 text-sm text-black placeholder:text-[#52525B] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center border-l-2 border-black bg-[#111111] text-[#FFD23F]"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>
    </header>
  );
}
