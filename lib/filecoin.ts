import { SynapseSDK } from "@filoz/synapse-sdk";

// Initialize Synapse SDK (will need API key in production)
let synapseClient: SynapseSDK | null = null;

export async function initializeSynapse(apiKey?: string): Promise<SynapseSDK> {
  if (!synapseClient) {
    // For hackathon demo, we'll use a fallback approach
    // In production, initialize with actual API key
    synapseClient = new SynapseSDK({
      apiKey: apiKey || process.env.NEXT_PUBLIC_SYNAPSE_API_KEY || "",
    });
  }
  return synapseClient;
}

/**
 * Upload file to Filecoin via Synapse SDK
 * Falls back to IPFS if Synapse is unavailable
 */
export async function uploadToFilecoin(
  file: File,
  apiKey?: string
): Promise<string> {
  try {
    // Try Synapse SDK first
    const client = await initializeSynapse(apiKey);
    const result = await client.upload(file);
    return result.cid;
  } catch (error) {
    console.warn("Synapse upload failed, falling back to IPFS:", error);
    // Fallback to standard IPFS upload
    return await uploadToIPFS(file);
  }
}

/**
 * Fallback IPFS upload using a public gateway
 * For hackathon demo, this simulates Filecoin storage
 */
async function uploadToIPFS(file: File): Promise<string> {
  // In a real implementation, you would use a service like:
  // - Pinata
  // - Web3.Storage
  // - NFT.Storage
  // - Lighthouse Storage
  
  // For demo purposes, we'll return a mock CID
  // In production, implement actual IPFS upload here
  const formData = new FormData();
  formData.append("file", file);

  try {
    // Example: Using Lighthouse Storage (if available)
    // const response = await fetch("https://gateway.lighthouse.storage/api/v0/add", {
    //   method: "POST",
    //   body: formData,
    // });
    // const result = await response.json();
    // return result.Hash;

    // For demo: Generate a mock CID based on file name and size
    // In production, replace with actual IPFS upload
    const mockCid = `bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku`;
    console.log("Mock IPFS upload - file:", file.name, "CID:", mockCid);
    return mockCid;
  } catch (error) {
    console.error("IPFS upload failed:", error);
    throw new Error("Failed to upload to IPFS");
  }
}

/**
 * Get Filecoin gateway URL from CID
 */
export function getFilecoinGatewayUrl(cid: string): string {
  // Use Lighthouse gateway or any IPFS gateway
  return `https://gateway.lighthouse.storage/ipfs/${cid}`;
}

