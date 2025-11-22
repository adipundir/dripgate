"use client";

import { useState } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { uploadToFilecoin, getFilecoinGatewayUrl } from "@/lib/filecoin";
import { DripListing } from "@/lib/types";

interface UploadDripProps {
  onUploadComplete?: (listing: DripListing) => void;
}

export function UploadDrip({ onUploadComplete }: UploadDripProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { authenticated } = usePrivy();
  const { wallets } = useWallets();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!authenticated || wallets.length === 0) {
      setError("Please connect your wallet first");
      return;
    }

    if (!file) {
      setError("Please select a file to upload");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a title");
      return;
    }

    if (!price.trim() || parseFloat(price) <= 0) {
      setError("Please enter a valid price");
      return;
    }

    setIsUploading(true);

    try {
      // Upload to Filecoin
      const cid = await uploadToFilecoin(file);

      // Create listing object
      const listing: DripListing = {
        id: Date.now().toString(),
        title: title.trim(),
        price: parseFloat(price).toFixed(2),
        sellerAddress: wallets[0].address,
        isLocked: true,
        previewUrl: URL.createObjectURL(file), // Preview from local file
        gatedCid: cid,
        description: description.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      // In a real app, you would save this to a database or smart contract
      // For now, we'll just show success and call the callback
      console.log("Listing created:", listing);
      setSuccess(true);

      // Reset form
      setFile(null);
      setTitle("");
      setPrice("");
      setDescription("");
      if (e.target instanceof HTMLFormElement) {
        e.target.reset();
      }

      if (onUploadComplete) {
        onUploadComplete(listing);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to upload file"
      );
    } finally {
      setIsUploading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="glass-strong rounded-xl p-8 border border-[var(--card-border)] text-center">
        <p className="text-white/60 mb-4">Connect your wallet to upload content</p>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-xl p-6 border border-[var(--card-border)]">
      <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: 'var(--font-sans)' }}>
        Upload New Drip
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Input */}
        <div>
          <label className="block text-sm font-medium mb-2 text-white/80">
            Content File
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            accept="image/*,video/*"
            className="w-full px-4 py-2 glass rounded-lg border border-[var(--card-border)] text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--neon-cyan)] file:text-[var(--background)] hover:file:bg-[var(--neon-blue)] cursor-pointer"
            disabled={isUploading}
          />
          {file && (
            <p className="mt-2 text-sm text-white/60">
              Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-2 text-white/80">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Exclusive Cyberpunk Art Collection"
            className="w-full px-4 py-2 glass rounded-lg border border-[var(--card-border)] text-white placeholder-white/40 focus:outline-none focus:border-[var(--neon-cyan)] transition-colors"
            disabled={isUploading}
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium mb-2 text-white/80">
            Price (USDC)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="5.00"
            className="w-full px-4 py-2 glass rounded-lg border border-[var(--card-border)] text-white placeholder-white/40 focus:outline-none focus:border-[var(--neon-cyan)] transition-colors"
            disabled={isUploading}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2 text-white/80">
            Description (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your exclusive content..."
            rows={3}
            className="w-full px-4 py-2 glass rounded-lg border border-[var(--card-border)] text-white placeholder-white/40 focus:outline-none focus:border-[var(--neon-cyan)] transition-colors resize-none"
            disabled={isUploading}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/20 border border-red-500 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-3 rounded-lg bg-[var(--neon-green)]/20 border border-[var(--neon-green)] text-[var(--neon-green)] text-sm">
            ✓ Content uploaded successfully! Your Drip is now live.
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isUploading || !file || !title || !price}
          className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-blue)] text-[var(--background)] hover:shadow-[0_0_20px_var(--neon-cyan)]"
        >
          {isUploading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⏳</span>
              Uploading to Filecoin...
            </span>
          ) : (
            "Upload to Filecoin & Create Listing"
          )}
        </button>
      </form>
    </div>
  );
}

