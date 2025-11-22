"use client";

import { PrivyProvider } from "@privy-io/react-auth";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || ""}
      config={{
        loginMethods: ["email", "wallet", "sms"],
        appearance: {
          theme: "dark",
          accentColor: "#00ffff",
          logo: "/logo.png",
        },
        embeddedWallets: {
          createOnLogin: "users-without-wallets",
        },
        defaultChain: {
          id: 137, // Polygon Mainnet
          name: "Polygon",
          network: "polygon",
          nativeCurrency: {
            name: "MATIC",
            symbol: "MATIC",
            decimals: 18,
          },
          rpcUrls: {
            default: {
              http: ["https://polygon-rpc.com"],
            },
          },
          blockExplorers: {
            default: {
              name: "PolygonScan",
              url: "https://polygonscan.com",
            },
          },
        },
        supportedChains: [
          {
            id: 137,
            name: "Polygon",
            network: "polygon",
            nativeCurrency: {
              name: "MATIC",
              symbol: "MATIC",
              decimals: 18,
            },
            rpcUrls: {
              default: {
                http: ["https://polygon-rpc.com"],
              },
            },
            blockExplorers: {
              default: {
                name: "PolygonScan",
                url: "https://polygonscan.com",
              },
            },
          },
        ],
      }}
    >
      {children}
    </PrivyProvider>
  );
}

