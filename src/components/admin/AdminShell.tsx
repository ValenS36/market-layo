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
      badgeTone: "blue" as const,
    },
    {
      href: "/admin/moderasi",
      label: "Moderasi Spam",
      icon: Flag,
      badge: counts.openReports,
      badgeTone: "red" as const,
    },
    {
      href: "/admin/pembayaran",
      label: "Verifikasi Bayar QR",
      icon: CreditCard,
      badge: counts.pendingPayments,
      badgeTone: "blue" as const,
    },
    {
      href: "/admin/iklan",
      label: "Kelola Iklan Sponsor",
      icon: Megaphone,
      badge: counts.activeSponsors,
      badgeTone: "blue" as const,
    },
    {
      href: "/admin/lencana",
      label: "Kelola Lencana",
      icon: BadgeCheck,
      badge: counts.pendingBadges,
      badgeTone: "blue" as const,
    },
  ];

  const SidebarBody = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <p className="text-lg font-bold tracking-tight text-[#0F172A]">MarketLayo</p>
          <p className="mt-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#64748B]">
            ADMIN PANEL • OPSI 1
          </p>
        </div>

        <nav className="mt-5 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[44px] items-center justify-between rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : item.badgeTone === "red" && item.badge > 0
                        ? "bg-[#FEE2E2] text-[#DC2626]"
                        : "bg-[#EFF6FF] text-[#2563EB]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
          <p className="font-semibold uppercase tracking-wide text-[#475569]">ROLE: ADMIN SISTEM</p>
          <p className="mt-0.5 font-medium text-[#0F172A]">{adminName}</p>
        </div>
        <Link
          href="/"
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#0F172A] shadow-xs transition-colors hover:bg-[#F8FAFC]"
        >
          <Home className="h-4 w-4" /> Kembali ke Beranda Publik
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <SidebarBody />
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 lg:hidden">
          <span className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-sm font-bold text-white shadow-xs">
            Admin MarketLayo
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu admin"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-slate-900/45 backdrop-blur-xs lg:hidden">
          <div className="relative h-full w-72 border-r border-[#E2E8F0] bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-3 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F1F5F9]"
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
