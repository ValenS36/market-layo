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
      <div className="border-2 md:border-[2.5px] border-black bg-white p-4 brutal-shadow-sm">
        <h1 className="font-display text-2xl font-bold">Inbox Percakapan P2P</h1>
        <p className="mt-1 text-xs text-[#52525B]">
          Negosiasi barang langsung tanpa membuka nomor HP pribadi.
        </p>
      </div>

      {rooms.length === 0 ? (
        <div className="border-2 border-black bg-white p-8 text-center brutal-shadow-sm">
          <MessageSquare className="mx-auto h-10 w-10 text-[#52525B]" />
          <p className="mt-3 font-display text-base font-bold">Belum ada percakapan.</p>
          <p className="mt-1 text-xs text-[#52525B]">
            Buka barang di Beranda lalu klik <strong>Chat Penjual</strong>, atau tawarkan barang di
            Linimasa DICARI.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex min-h-[44px] items-center border-2 border-black bg-[#FFD23F] px-4 font-display text-sm font-bold brutal-shadow-sm"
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
              className="flex items-center gap-3 border-2 md:border-[2.5px] border-black bg-white p-3.5 brutal-shadow-sm hover:bg-[#FFFDF5]"
            >
              <img
                src={room.thumbnailUrl || "/images/seed/kasur-1.jpg"}
                alt={room.contextTitle}
                className="h-16 w-16 shrink-0 border-2 border-black object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold md:text-base">
                      {room.peerName}
                    </span>
                    <BrutalBadge tone={room.contextType === "DIJUAL" ? "mint" : "orange"}>
                      {room.contextType}
                    </BrutalBadge>
                  </div>
                  <span className="font-mono text-[11px] text-[#52525B]">
                    {formatRelativeTimeId(room.lastMessageAt)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-bold text-[#111111]">
                  {room.contextTitle}
                  {room.contextPriceOrBudget ? ` • ${formatRupiah(room.contextPriceOrBudget)}` : ""}
                </p>
                <p className="mt-1 truncate text-xs text-[#52525B]">
                  {room.lastMessage || "Klik untuk mulai mengobrol..."}
                </p>
              </div>
              {room.unreadCount > 0 && (
                <span className="flex h-6 min-w-[24px] items-center justify-center border-2 border-black bg-[#FF6B6B] px-1.5 font-mono text-xs font-bold">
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
