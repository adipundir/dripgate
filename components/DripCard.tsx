"use client";

import { useState } from "react";
import { DripListing } from "@/lib/types";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { ethers } from "ethers";
import { sendUSDCPayment, requestReveal, POLYGON_CHAIN_ID } from "@/lib/payment";
import { PaymentContext } from "@/lib/types";

interface DripCardProps {
  listing: DripListing;
}

export function DripCard({ listing }: DripCardProps) {
  const [isUnlocked, setIsUnlocked] = useState(!listing.isLocked);
  const [isLoading, setIsLoading] = useState(false);
  const [dripUrl, setDripUrl] = useState<string | null>(
    !listing.isLocked ? listing.previewUrl : null
  );
  const [error, setError] = useState<string | null>(null);
  const { authenticated, user } = usePrivy();
  const { wallets } = useWallets();

  const handleUnlock = async () => {
    if (!authenticated || wallets.length === 0) {
      setError("Please connect your wallet first");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Request reveal (will get 402)
      const response = await fetch(`/api/drip/${listing.id}/reveal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 402) {
        // Step 2: Get payment context from 402 response
        const paymentData: { error: string; paymentContext: PaymentContext } =
          await response.json();
        const paymentContext = paymentData.paymentContext;

        // Step 3: Get provider and signer from Privy
        const wallet = wallets[0];
        if (!wallet) {
          throw new Error("No wallet connected");
        }

        const provider = await wallet.getEthersProvider();
        const signer = await wallet.getEthersSigner();

        // Step 4: Send USDC payment
        const txHash = await sendUSDCPayment(
          provider,
          signer,
          paymentContext
        );

        // Step 5: Wait a moment for transaction to propagate
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Step 6: Retry reveal with payment proof
        const revealResponse = await requestReveal(listing.id, txHash);
        setDripUrl(revealResponse.dripUrl);
        setIsUnlocked(true);
      } else if (response.ok) {
        // Already unlocked
        const data = await response.json();
        setDripUrl(data.dripUrl);
        setIsUnlocked(true);
      } else {
        throw new Error(`Unexpected response: ${response.status}`);
      }
    } catch (err) {
      console.error("Unlock error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to unlock content"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-strong rounded-xl overflow-hidden border border-[var(--card-border)] hover:border-[var(--neon-cyan)] transition-all duration-300 group">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--card-bg)]">
        {isUnlocked && dripUrl ? (
          <img
            src={dripUrl}
            alt={listing.title}
            className="w-full h-full object-cover animate-reveal"
            onError={() => {
              // Fallback to preview if main image fails
              setDripUrl(listing.previewUrl);
            }}
          />
        ) : (
          <>
            {/* Blurred/Locked Preview */}
            <div
              className="w-full h-full bg-cover bg-center blur-md scale-110"
              style={{
                backgroundImage: `url(${listing.previewUrl})`,
              }}
            />
            {/* Lock Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="text-6xl mb-4">🔒</div>
              <div className="text-[var(--neon-cyan)] font-bold text-xl mb-2">
                LOCKED
              </div>
              <div className="text-white/80 text-sm">
                Pay {listing.price} USDC to unlock
              </div>
            </div>
          </>
        )}

        {/* Price Badge */}
        {!isUnlocked && (
          <div className="absolute top-4 right-4 px-3 py-1.5 glass rounded-lg border border-[var(--neon-cyan)]">
            <span className="text-[var(--neon-cyan)] font-bold">
              {listing.price} USDC
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg mb-1 text-white group-hover:text-[var(--neon-cyan)] transition-colors">
          {listing.title}
        </h3>
        {listing.description && (
          <p className="text-white/60 text-sm mb-4 line-clamp-2">
            {listing.description}
          </p>
        )}

        {/* Action Button */}
        {!isUnlocked ? (
          <button
            onClick={handleUnlock}
            disabled={isLoading || !authenticated}
            className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-blue)] text-[var(--background)] hover:shadow-[0_0_20px_var(--neon-cyan)] animate-pulse-neon"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Processing Payment...
              </span>
            ) : !authenticated ? (
              "Connect Wallet to Unlock"
            ) : (
              `Unlock for ${listing.price} USDC`
            )}
          </button>
        ) : (
          <div className="w-full py-3 px-4 rounded-lg font-medium text-center bg-[var(--neon-green)]/20 text-[var(--neon-green)] border border-[var(--neon-green)]">
            ✓ Unlocked
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-3 p-2 rounded-lg bg-red-500/20 border border-red-500 text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

