import { mockListings } from "@/data/listings";
import { DripCard } from "@/components/DripCard";
import { WalletButton } from "@/components/WalletButton";

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-strong border-b border-[var(--card-border)]">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold neon-glow-cyan" style={{ fontFamily: 'var(--font-sans)' }}>
              DripGate
            </h1>
            <span className="text-sm text-white/60">Pay-to-View Marketplace</span>
          </div>
          <WalletButton />
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-5xl font-bold mb-4 neon-glow-cyan" style={{ fontFamily: 'var(--font-sans)' }}>
          The Agentic Pay-to-View Protocol
        </h2>
        <p className="text-xl text-white/70 max-w-2xl mx-auto mb-8">
          Exclusive content gated behind HTTP 402 payments. 
          AI Agents and Humans pay a toll to access The Drip.
        </p>
        <div className="flex items-center justify-center gap-4 text-sm text-white/50">
          <span className="px-3 py-1 glass rounded-lg">Polygon PoS</span>
          <span className="px-3 py-1 glass rounded-lg">Filecoin Storage</span>
          <span className="px-3 py-1 glass rounded-lg">HTTP 402 Protocol</span>
        </div>
      </section>

      {/* Listings Grid */}
      <main className="container mx-auto px-4 pb-16">
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-sans)' }}>
            Available Drips
          </h3>
          <p className="text-white/60">
            {mockListings.length} exclusive content pieces waiting to be unlocked
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mockListings.map((listing) => (
            <DripCard key={listing.id} listing={listing} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--card-border)] mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-white/40 text-sm">
          <p>Built for Coinbase CDP, Polygon, and Filecoin hackathon tracks</p>
          <p className="mt-2">Powered by HTTP 402 Protocol • The Agentic Web</p>
        </div>
      </footer>
    </div>
  );
}
