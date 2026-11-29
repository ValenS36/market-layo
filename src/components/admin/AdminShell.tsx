"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  CreditCard,
  Flag,
  Home,
  Megaphone,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";

export interface AdminCounts {
  pendingSellers: number;
  openReports: number;
  pendingPayments: number;
  activeSponsors: number;
  pendingBadges: number;
}

export function AdminShell({
  counts,
  adminName,
  children,
}: {
  counts: AdminCounts;
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { href: "/admin", label: "Ringkasan KPI", icon: BarChart3 },
    {
      href: "/admin/penjual",
      label: "Verifikasi Penjual",
      icon: ShieldCheck,
      badge: counts.pendingSellers,
    },
    {
      href: "/admin/moderasi",
      label: "Moderasi Spam",
      icon: Flag,
      badge: counts.openReports,
    },
    {
      href: "/admin/pembayaran",
      label: "Verifikasi Bayar QR",
      icon: CreditCard,
      badge: counts.pendingPayments,
    },
    {
      href: "/admin/iklan",
      label: "Kelola Iklan Sponsor",
      icon: Megaphone,
      badge: counts.activeSponsors,
    },
    {
      href: "/admin/lencana",
      label: "Kelola Lencana",
      icon: BadgeCheck,
      badge: counts.pendingBadges,
    },
  ];

  const SidebarBody = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="border-2 border-black bg-[#FFD23F] p-3 brutal-shadow-sm">
          <p className="font-display text-lg font-bold">MARKETLAYO</p>
          <p className="font-mono text-[10px] font-bold">ADMIN PANEL • OPSI 1</p>
        </div>

        <nav className="mt-5 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[44px] items-center justify-between border-2 border-black px-3 py-2 text-xs font-bold ${
                  active ? "bg-[#FFD23F] brutal-shadow-sm" : "bg-white hover:bg-[#FFFDF5]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.badge === "number" && (
                  <span className="border border-black bg-black px-1.5 py-0.5 font-mono text-[10px] text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t-2 border-black pt-4">
        <div className="border-2 border-black bg-[#C4B5FD] p-3 text-xs">
          <p className="font-bold uppercase">ROLE: ADMIN SISTEM</p>
          <p className="mt-0.5">{adminName}</p>
        </div>
        <Link
          href="/"
          className="flex min-h-[44px] items-center justify-center gap-2 border-2 border-black bg-white text-xs font-bold brutal-shadow-sm"
        >
          <Home className="h-4 w-4" /> Kembali ke Beranda Publik
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFFDF5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r-[2.5px] border-black bg-white lg:block">
        <SidebarBody />
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b-[2.5px] border-black bg-white px-4 py-3 lg:hidden">
          <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-1 font-display text-sm font-bold">
            ADMIN MARKETLAYO
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu admin"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 lg:hidden">
          <div className="relative h-full w-72 border-r-[3px] border-black bg-white">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarBody />
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}
