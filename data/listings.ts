import { DripListing } from "@/lib/types";

export const mockListings: DripListing[] = [
  {
    id: "1",
    title: "Exclusive Cyberpunk Art Collection",
    price: "5.00",
    sellerAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    isLocked: true,
    previewUrl: "/api/placeholder/400/600",
    gatedCid: "bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
    description: "Premium digital art pieces from renowned cyberpunk artists",
  },
  {
    id: "2",
    title: "Rare NFT Metadata Bundle",
    price: "10.00",
    sellerAddress: "0x8ba1f109551bD432803012645Hac136c22C172",
    isLocked: true,
    previewUrl: "/api/placeholder/400/600",
    gatedCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
    description: "Exclusive metadata for rare NFT collection",
  },
  {
    id: "3",
    title: "Agent Training Dataset",
    price: "2.50",
    sellerAddress: "0x1234567890123456789012345678901234567890",
    isLocked: false,
    previewUrl: "https://gateway.lighthouse.storage/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
    gatedCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
    description: "High-quality training data for AI agents",
  },
  {
    id: "4",
    title: "Premium Content Vault",
    price: "15.00",
    sellerAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    isLocked: true,
    previewUrl: "/api/placeholder/400/600",
    gatedCid: "bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
    description: "Access to exclusive premium content vault",
  },
  {
    id: "5",
    title: "Unlocked Demo Content",
    price: "0.00",
    sellerAddress: "0x0000000000000000000000000000000000000000",
    isLocked: false,
    previewUrl: "https://gateway.lighthouse.storage/ipfs/bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
    gatedCid: "bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
    description: "Free demo content to showcase the platform",
  },
];

export function getListingById(id: string): DripListing | undefined {
  return mockListings.find((listing) => listing.id === id);
}

