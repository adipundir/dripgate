"use client";

import { usePrivy } from "@privy-io/react-auth";
import { useEffect, useState } from "react";

export function WalletButton() {
  const { ready, authenticated, user, login, logout } = usePrivy();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !ready) {
    return (
      <div className="h-10 w-32 glass rounded-lg animate-pulse"></div>
    );
  }

  if (!authenticated) {
    return (
      <button
        onClick={login}
        className="px-6 py-2 glass-strong rounded-lg border border-[var(--neon-cyan)] text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)] hover:text-[var(--background)] transition-all duration-300 font-medium"
      >
        Connect Wallet
      </button>
    );
  }

  const address = user?.wallet?.address || "Unknown";
  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <div className="flex items-center gap-3">
      <div className="px-4 py-2 glass-strong rounded-lg border border-[var(--card-border)] text-sm">
        {shortAddress}
      </div>
      <button
        onClick={logout}
        className="px-4 py-2 glass-strong rounded-lg border border-[var(--neon-pink)] text-[var(--neon-pink)] hover:bg-[var(--neon-pink)] hover:text-[var(--background)] transition-all duration-300 text-sm"
      >
        Disconnect
      </button>
    </div>
  );
}

