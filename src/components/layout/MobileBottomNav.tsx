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
      className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t-[2.5px] border-black bg-white md:hidden"
    >
      <Link
        href="/"
        data-tab-active={isActive("/") ? "true" : "false"}
        className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold brutal-interactive active:scale-95 ${
          isActive("/") ? "bg-[#FFD23F]" : ""
        }`}
      >
        <Home className="h-4 w-4" />
        <span>Beranda</span>
      </Link>
      <Link
        href="/linimasa"
        data-tab-active={isActive("/linimasa") ? "true" : "false"}
        className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold brutal-interactive active:scale-95 ${
          isActive("/linimasa") ? "bg-[#FFD23F]" : ""
        }`}
      >
        <Newspaper className="h-4 w-4" />
        <span>Linimasa</span>
      </Link>
      <Link
        href="/posting/baru"
        data-tab-active={isActive("/posting") ? "true" : "false"}
        className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 border-x-2 border-black bg-[#FFD23F] text-[11px] font-bold brutal-interactive active:scale-95"
      >
        <PlusCircle className="h-5 w-5" />
        <span>Posting</span>
      </Link>
      <Link
        href="/chat"
        data-tab-active={isActive("/chat") ? "true" : "false"}
        className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold brutal-interactive active:scale-95 ${
          isActive("/chat") ? "bg-[#FFD23F]" : ""
        }`}
      >
        <div className="relative">
          <MessageSquare className="h-4 w-4" />
          {unreadChatCount > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center border border-black bg-[#FF6B6B] px-0.5 text-[9px] font-bold">
              {unreadChatCount > 9 ? "9+" : unreadChatCount}
            </span>
          )}
        </div>
        <span>Chat</span>
      </Link>
      <Link
        href="/profil"
        data-tab-active={isActive("/profil") ? "true" : "false"}
        className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold brutal-interactive active:scale-95 ${
          isActive("/profil") ? "bg-[#FFD23F]" : ""
        }`}
      >
        <User className="h-4 w-4" />
        <span>Profil</span>
      </Link>
    </nav>
  );
}
