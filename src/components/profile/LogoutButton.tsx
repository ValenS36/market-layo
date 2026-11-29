"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <BrutalButton type="button" variant="coral" size="sm" onClick={handleLogout} disabled={loading}>
      <LogOut className="h-4 w-4" />
      {loading ? "Keluar..." : "Keluar Akun"}
    </BrutalButton>
  );
}
