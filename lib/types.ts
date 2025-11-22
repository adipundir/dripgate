export type DripListing = {
  id: string;
  title: string;
  price: string; // e.g. "1.00"
  sellerAddress: string;
  isLocked: boolean;
  previewUrl: string; // Low res or blurred
  gatedCid: string; // The Filecoin CID (Hidden until paid)
  createdAt?: string;
  description?: string;
};

export type PaymentContext = {
  chainId: number; // 137 for Polygon
  recipient: string; // Seller wallet address
  amount: string; // Price in USDC
  token: string; // USDC contract address
};

export type PaymentRequiredResponse = {
  error: string;
  paymentContext: PaymentContext;
};

export type RevealResponse = {
  status: "unlocked";
  dripUrl: string; // Filecoin gateway URL
};

export type PaymentProof = {
  txHash: string;
  listingId: string;
  timestamp: number;
};

