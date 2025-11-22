import { NextRequest, NextResponse } from "next/server";
import { getListingById } from "@/data/listings";
import { PaymentRequiredResponse, RevealResponse } from "@/lib/types";

// USDC on Polygon Mainnet
const USDC_ADDRESS = "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359";
const POLYGON_CHAIN_ID = 137;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const listing = getListingById(id);

    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      );
    }

    // Check for payment proof in headers
    const paymentTxHash = req.headers.get("x-payment-tx-hash");

    // If no payment proof, return 402 Payment Required
    if (!paymentTxHash || paymentTxHash.trim() === "") {
      const paymentContext: PaymentRequiredResponse = {
        error: "Payment Required",
        paymentContext: {
          chainId: POLYGON_CHAIN_ID,
          recipient: listing.sellerAddress,
          amount: listing.price,
          token: USDC_ADDRESS,
        },
      };

      return NextResponse.json(paymentContext, { status: 402 });
    }

    // For hackathon demo: if payment proof exists, assume it's valid
    // In production, you would verify the transaction on-chain here
    // Example: Check if txHash exists on Polygon, amount matches, recipient matches, etc.

    // Build Filecoin gateway URL
    const dripUrl = `https://gateway.lighthouse.storage/ipfs/${listing.gatedCid}`;

    const response: RevealResponse = {
      status: "unlocked",
      dripUrl,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error in reveal route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

