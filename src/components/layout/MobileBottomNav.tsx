"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, PlusCircle, MessageSquare, User } from "lucide-react";
import { animate, createScope, spring } from "animejs";
import { prefersReducedMotion } from "@/lib/motion";

export function MobileBottomNav({ unreadChatCount = 0 }: { unreadChatCount?: number }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || prefersReducedMotion()) return;

    const scope = createScope({ root: navRef }).add(() => {
      const activeIcon = nav.querySelector("[data-tab-active='true'] svg");
      if (activeIcon) {
        animate(activeIcon, {
          scale: [0.85, 1.1, 1],
          duration: 240,
          ease: spring({ bounce: 0.25, duration: 240 }),
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label="Navigasi Mobile"
      className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#E2E8F0] bg-white/95 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
    >
      <Link
        href="/"
        data-tab-active={isActive("/") ? "true" : "false"}
        className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold brutal-interactive active:scale-95 ${
          isActive("/") ? "text-[#2563EB]" : "text-[#64748B]"
        }`}
      >
        <Home className="h-4 w-4" />
        <span>Beranda</span>
      </Link>
      <Link
        href="/linimasa"
        data-tab-active={isActive("/linimasa") ? "true" : "false"}
        className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold brutal-interactive active:scale-95 ${
          isActive("/linimasa") ? "text-[#2563EB]" : "text-[#64748B]"
        }`}
      >
        <Newspaper className="h-4 w-4" />
        <span>Linimasa</span>
      </Link>
      <Link
        href="/posting/baru"
        data-tab-active={isActive("/posting") ? "true" : "false"}
        className="mx-1.5 my-1.5 flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#2563EB] text-[11px] font-semibold text-white shadow-sm brutal-interactive active:scale-95"
      >
        <PlusCircle className="h-5 w-5" />
        <span>Posting</span>
      </Link>
      <Link
        href="/chat"
        data-tab-active={isActive("/chat") ? "true" : "false"}
        className={`relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold brutal-interactive active:scale-95 ${
          isActive("/chat") ? "text-[#2563EB]" : "text-[#64748B]"
        }`}
      >
        <div className="relative">
          <MessageSquare className="h-4 w-4" />
          {unreadChatCount > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9px] font-bold text-white">
              {unreadChatCount > 9 ? "9+" : unreadChatCount}
            </span>
          )}
        </div>
        <span>Chat</span>
      </Link>
      <Link
        href="/profil"
        data-tab-active={isActive("/profil") ? "true" : "false"}
        className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold brutal-interactive active:scale-95 ${
          isActive("/profil") ? "text-[#2563EB]" : "text-[#64748B]"
        }`}
      >
        <User className="h-4 w-4" />
        <span>Profil</span>
      </Link>
    </nav>
  );
}
