"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flag, Send } from "lucide-react";
import { animate } from "animejs";
import { formatRupiah } from "@/lib/format";
import { popElement, prefersReducedMotion } from "@/lib/motion";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { ReportModal } from "@/components/modals/ReportModal";

export interface ChatMessageItem {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export function ChatRoomClient({
  roomId,
  currentUserId,
  peerName,
  contextBanner,
  initialMessages,
}: {
  roomId: string;
  currentUserId: string;
  peerName: string;
  contextBanner: {
    type: "DIJUAL" | "DICARI";
    title: string;
    priceOrBudget: number | null;
    statusLabel: string;
    linkHref: string;
    thumbnailUrl: string | null;
  };
  initialMessages: ChatMessageItem[];
}) {
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(initialMessages.length);

  const quickReplies =
    contextBanner.type === "DIJUAL"
      ? ["Masih ada?", "Bisa nego?", "COD dekat kampus?"]
      : ["Saya ada barangnya!", "Boleh kirim foto?", "Lokasi di mana?"];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    if (messages.length > prevCountRef.current && listRef.current && !prefersReducedMotion()) {
      const bubbles = listRef.current.querySelectorAll("[data-msg-row]");
      const lastBubble = bubbles[bubbles.length - 1] as HTMLElement | undefined;
      if (lastBubble) {
        animate(lastBubble, {
          y: [10, 0],
          opacity: [0, 1],
          duration: 220,
          ease: "outQuad",
        });
      }
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch(`/api/chat/rooms/${roomId}/messages`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Ignore transient network hiccup
      }
    }

    const interval = setInterval(poll, 2500);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [roomId]);

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/chat/rooms/${roomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setDraft("");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-170px)] min-h-[480px] max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white brutal-shadow-md">
      {/* Sticky Peer Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F1F5F9]"
            aria-label="Kembali ke inbox"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-sm font-bold text-[#0F172A] md:text-base">{peerName}</p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Chat langsung sistem (No. HP aman terjaga)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
        >
          <Flag className="h-3.5 w-3.5" /> Lapor
        </button>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="CHAT_ROOM"
        targetId={roomId}
        targetLabel={`Percakapan dengan ${peerName}`}
      />

      {/* Product / DICARI Context Ribbon */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          {contextBanner.thumbnailUrl && (
            <img
              src={contextBanner.thumbnailUrl}
              alt={contextBanner.title}
              className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <BrutalBadge tone={contextBanner.type === "DIJUAL" ? "mint" : "orange"}>
                {contextBanner.type}
              </BrutalBadge>
              <span className="truncate text-xs font-bold text-[#0F172A] md:text-sm">
                {contextBanner.title}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB]">
              {contextBanner.priceOrBudget ? formatRupiah(contextBanner.priceOrBudget) : "Negosiasi"}{" "}
              <span className="text-[#64748B]">• {contextBanner.statusLabel}</span>
            </p>
          </div>
        </div>
        <Link
          href={contextBanner.linkHref}
          className="shrink-0 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs hover:bg-[#F1F5F9]"
        >
          Lihat
        </Link>
      </div>

      {/* Messages Area */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4">
        {messages.length === 0 ? (
          <p className="mt-8 text-center text-xs font-semibold text-[#64748B]">
            Mulai percakapan dengan mengirim pesan atau pilih saran cepat di bawah.
          </p>
        ) : (
          messages.map((m) => {
            const isMine = m.senderId === currentUserId;
            return (
              <div
                key={m.id}
                data-msg-row
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2.5 text-sm shadow-xs ${
                    isMine
                      ? "rounded-2xl rounded-br-sm bg-[#2563EB] text-white"
                      : "rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white text-[#0F172A]"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed">{m.body}</p>
                  <p
                    className={`mt-1 font-mono text-[10px] ${
                      isMine ? "text-white/80" : "text-[#94A3B8]"
                    }`}
                  >
                    {new Date(m.createdAt).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Reply Chips */}
      <div className="flex gap-2 overflow-x-auto border-t border-[#E2E8F0] bg-white px-4 py-2.5">
        {quickReplies.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              popElement(e.currentTarget);
              sendMessage(chip);
            }}
            className="min-h-[34px] shrink-0 cursor-pointer rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#334155] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] brutal-interactive brutal-press"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(draft);
        }}
        className="flex gap-2 border-t border-[#E2E8F0] bg-white p-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis pesan negosiasi atau jadwal COD..."
          className="min-h-[44px] flex-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
        />
        <BrutalButton type="submit" variant="yellow" disabled={sending || !draft.trim()}>
          <Send className="h-4 w-4" />
          <span>Kirim</span>
        </BrutalButton>
      </form>
    </div>
  );
}
