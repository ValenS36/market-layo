import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "./Navbar";
import { MobileBottomNav } from "./MobileBottomNav";
import { Footer } from "./Footer";
import { PageReveal } from "@/components/motion/PageReveal";

export async function AppShell({
  children,
  initialQuery = "",
}: {
  children: React.ReactNode;
  initialQuery?: string;
}) {
  const user = await getCurrentUser();

  let unreadChatCount = 0;
  if (user) {
    unreadChatCount = await prisma.chatMessage.count({
      where: {
        isRead: false,
        senderId: { not: user.id },
        room: {
          OR: [{ buyerId: user.id }, { sellerId: user.id }],
        },
      },
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar user={user} unreadChatCount={unreadChatCount} initialQuery={initialQuery} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 md:px-6">
        <PageReveal>{children}</PageReveal>
      </main>
      <Footer />
      <MobileBottomNav unreadChatCount={unreadChatCount} />
    </div>
  );
}
