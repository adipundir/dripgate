import { ethers } from "ethers";
import { PaymentContext } from "./types";

// USDC on Polygon Mainnet
export const USDC_ADDRESS = "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359";
export const POLYGON_CHAIN_ID = 137;

// USDC ABI (minimal - just transfer function)
const USDC_ABI = [
  "function transfer(address to, uint256 amount) external returns (bool)",
  "function decimals() external view returns (uint8)",
];

/**
 * Send USDC payment on Polygon
 * @param provider - Ethers provider (from Privy)
 * @param paymentContext - Payment details from 402 response
 * @returns Transaction hash
 */
export async function sendUSDCPayment(
  provider: ethers.Provider,
  signer: ethers.Signer,
  paymentContext: PaymentContext
): Promise<string> {
  try {
    // Get USDC contract
    const usdcContract = new ethers.Contract(
      paymentContext.token,
      USDC_ABI,
      signer
    );

    // Get decimals (USDC typically has 6 decimals)
    const decimals = await usdcContract.decimals();

    // Convert amount to wei (with proper decimals)
    const amount = ethers.parseUnits(paymentContext.amount, decimals);

    // Send transaction
    const tx = await usdcContract.transfer(paymentContext.recipient, amount);

    // Wait for transaction to be mined
    const receipt = await tx.wait();

    return receipt.hash;
  } catch (error) {
    console.error("Payment transaction failed:", error);
    throw error;
  }
}

/**
 * Check if user has sufficient USDC balance
 */
export async function checkUSDCBalance(
  provider: ethers.Provider,
  address: string,
  requiredAmount: string,
  tokenAddress: string = USDC_ADDRESS
): Promise<{ hasBalance: boolean; balance: string }> {
  try {
    const usdcContract = new ethers.Contract(
      tokenAddress,
      USDC_ABI,
      provider
    );

    const decimals = await usdcContract.decimals();
    const balance = await usdcContract.balanceOf(address);
    const required = ethers.parseUnits(requiredAmount, decimals);

    return {
      hasBalance: balance >= required,
      balance: ethers.formatUnits(balance, decimals),
    };
  } catch (error) {
    console.error("Balance check failed:", error);
    throw error;
  }
}

/**
 * Request content reveal with payment
 * Handles the full flow: request -> 402 -> pay -> retry -> reveal
 */
export async function requestReveal(
  listingId: string,
  paymentTxHash: string
): Promise<{ dripUrl: string }> {
  const response = await fetch(`/api/drip/${listingId}/reveal`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-payment-tx-hash": paymentTxHash,
    },
  });

  if (response.status === 402) {
    const data = await response.json();
    throw new Error(`Payment required: ${JSON.stringify(data)}`);
  }

  if (!response.ok) {
    throw new Error(`Failed to reveal content: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

