import React from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";

export interface InboxRoomItem {
  id: string;
  peerName: string;
  peerHasBadge: boolean;
  contextTitle: string;
  contextPriceOrBudget: number | null;
  contextType: "DIJUAL" | "DICARI";
  thumbnailUrl: string | null;
  lastMessage: string | null;
  lastMessageAt: string;
  unreadCount: number;
}

export function ChatInboxClient({ rooms }: { rooms: InboxRoomItem[] }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 brutal-shadow-sm">
        <h1 className="text-2xl font-bold text-[#0F172A]">Inbox Percakapan P2P</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Negosiasi barang langsung tanpa membuka nomor HP pribadi.
        </p>
      </div>

      {rooms.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center brutal-shadow-sm">
          <MessageSquare className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <p className="mt-3 text-base font-bold text-[#0F172A]">Belum ada percakapan.</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Buka barang di Beranda lalu klik <strong>Chat Penjual</strong>, atau tawarkan barang di
            Linimasa Dicari.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#1D4ED8]"
          >
            Jelajah Katalog →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rooms.map((room) => (
            <Link
              key={room.id}
              href={`/chat/${room.id}`}
              className="flex items-center gap-3.5 rounded-2xl border border-[#E2E8F0] bg-white p-4 brutal-shadow-sm brutal-interactive hover:border-[#BFDBFE] hover:bg-[#F8FAFC]"
            >
              <img
                src={room.thumbnailUrl || "/images/seed/kasur-1.jpg"}
                alt={room.contextTitle}
                className="h-16 w-16 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0F172A] md:text-base">
                      {room.peerName}
                    </span>
                    <BrutalBadge tone={room.contextType === "DIJUAL" ? "mint" : "orange"}>
                      {room.contextType}
                    </BrutalBadge>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {formatRelativeTimeId(room.lastMessageAt)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#1E3A8A]">
                  {room.contextTitle}
                  {room.contextPriceOrBudget ? ` • ${formatRupiah(room.contextPriceOrBudget)}` : ""}
                </p>
                <p className="mt-1 truncate text-xs text-[#64748B]">
                  {room.lastMessage || "Klik untuk mulai mengobrol..."}
                </p>
              </div>
              {room.unreadCount > 0 && (
                <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#EF4444] px-2 font-mono text-xs font-bold text-white">
                  {room.unreadCount}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
