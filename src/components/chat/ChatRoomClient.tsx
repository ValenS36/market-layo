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
    <div className="mx-auto flex h-[calc(100vh-170px)] min-h-[480px] max-w-3xl flex-col border-2 md:border-[2.5px] border-black bg-white brutal-shadow-md">
      {/* Sticky Peer Header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-black bg-[#FFD23F] px-3 py-2.5 md:px-4">
        <div className="flex items-center gap-2.5">
          <Link
            href="/chat"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white"
            aria-label="Kembali ke inbox"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="font-display text-sm font-bold md:text-base">{peerName}</p>
            <p className="text-[11px] font-semibold text-[#111111]">
              Chat langsung sistem (No. HP aman terjaga)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-[#FF6B6B] px-2.5 text-xs font-bold"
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
      <div className="flex items-center justify-between gap-3 border-b-2 border-black bg-[#F4F1E8] px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {contextBanner.thumbnailUrl && (
            <img
              src={contextBanner.thumbnailUrl}
              alt={contextBanner.title}
              className="h-11 w-11 shrink-0 border-2 border-black object-cover"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <BrutalBadge tone={contextBanner.type === "DIJUAL" ? "mint" : "orange"}>
                {contextBanner.type}
              </BrutalBadge>
              <span className="truncate font-display text-xs font-bold md:text-sm">
                {contextBanner.title}
              </span>
            </div>
            <p className="font-mono text-xs font-bold">
              {contextBanner.priceOrBudget ? formatRupiah(contextBanner.priceOrBudget) : "Negosiasi"}{" "}
              • {contextBanner.statusLabel}
            </p>
          </div>
        </div>
        <Link
          href={contextBanner.linkHref}
          className="shrink-0 border-2 border-black bg-white px-2.5 py-1.5 text-xs font-bold"
        >
          Lihat
        </Link>
      </div>

      {/* Messages Area */}
      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto bg-[#FFFDF5] p-3 md:p-4">
        {messages.length === 0 ? (
          <p className="mt-8 text-center text-xs font-bold text-[#52525B]">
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
                  className={`max-w-[80%] border-2 border-black px-3.5 py-2 text-sm brutal-shadow-sm ${
                    isMine ? "bg-[#74B9FF]" : "bg-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <p className="mt-1 font-mono text-[10px] text-[#111111]/75">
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
      <div className="flex gap-2 overflow-x-auto border-t-2 border-black bg-white px-3 py-2">
        {quickReplies.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              popElement(e.currentTarget);
              sendMessage(chip);
            }}
            className="min-h-[36px] shrink-0 cursor-pointer border-2 border-black bg-[#F4F1E8] px-3 text-xs font-bold hover:bg-[#FFD23F] brutal-interactive brutal-press"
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
        className="flex gap-2 border-t-2 border-black bg-white p-2.5 md:p-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis pesan negosiasi atau jadwal COD..."
          className="min-h-[44px] flex-1 border-2 border-black bg-[#FFFDF5] px-3 text-sm focus:outline-none"
        />
        <BrutalButton type="submit" variant="yellow" disabled={sending || !draft.trim()}>
          <Send className="h-4 w-4" />
          <span>Kirim</span>
        </BrutalButton>
      </form>
    </div>
  );
}
