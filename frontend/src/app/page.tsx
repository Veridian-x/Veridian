import Link from "next/link";
import { ArrowRight, ShieldCheck, Globe, Zap, Lock, Link2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Immutable Verification",
    desc: "Every product event is anchored on the Stellar blockchain — tamper-proof and permanently auditable.",
    color: "text-brand-300",
    bg: "from-brand-500/20 to-brand-500/0",
  },
  {
    icon: Globe,
    title: "Global Transparency",
    desc: "Anyone with a product ID can verify the entire chain of custody across borders and jurisdictions.",
    color: "text-accent-cyan",
    bg: "from-cyan-500/20 to-cyan-500/0",
  },
  {
    icon: Zap,
    title: "Near-Zero Cost",
    desc: "Stellar's 3–5 second finality and sub-cent fees make per-event recording economically viable.",
    color: "text-amber-300",
    bg: "from-amber-500/20 to-amber-500/0",
  },
  {
    icon: Lock,
    title: "Soroban Contracts",
    desc: "Business logic lives in auditable Rust contracts on Stellar's Soroban VM — no centralized trust.",
    color: "text-violet-300",
    bg: "from-violet-500/20 to-violet-500/0",
  },
];

const STATS = [
  { value: "~5s", label: "Ledger finality" },
  { value: "<$0.01", label: "Per-event cost" },
  { value: "100%", label: "On-chain audit trail" },
  { value: "MIT", label: "Open source" },
];

const CHAIN_STEPS = ["Manufactured", "QC Passed", "Packaged", "Shipped", "Delivered"];

export default function HomePage() {
  return (
    <div>
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-24 text-center">
        <div className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-brand-300 text-sm font-medium mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          Powered by Stellar · Soroban Smart Contracts
        </div>

        <h1
          className="animate-fade-in-up text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tightest mb-6"
          style={{ animationDelay: "60ms" }}
        >
          Trust the <span className="gradient-text glow-text">Chain</span>
          <br />
          Not the Claim
        </h1>

        <p
          className="animate-fade-in-up text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ animationDelay: "120ms" }}
        >
          Veridian anchors every product event — manufacture, ship, inspect, deliver — immutably on the
          Stellar blockchain. Consumers verify. Counterfeits die.
        </p>

        <div
          className="animate-fade-in-up flex flex-wrap items-center justify-center gap-4"
          style={{ animationDelay: "180ms" }}
        >
          <Link href="/track">
            <Button size="lg">
              Track a Product <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Register Product
            </Button>
          </Link>
        </div>

        {/* Chain visual */}
        <div
          className="animate-fade-in-up mt-24 flex items-center justify-center gap-2 sm:gap-3 flex-wrap"
          style={{ animationDelay: "240ms" }}
        >
          {CHAIN_STEPS.map((step, i) => (
            <div key={step} className="flex items-center gap-2 sm:gap-3">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`relative w-11 h-11 rounded-full border flex items-center justify-center text-xs font-bold transition-all ${
                    i < 3
                      ? "border-brand-500/40 bg-brand-500/10 text-brand-300 shadow-glow-sm"
                      : "border-white/10 bg-white/[0.02] text-gray-600"
                  }`}
                >
                  {i + 1}
                  {i < 3 && <span className="absolute inset-0 rounded-full ring-1 ring-brand-400/20 animate-glow-pulse" />}
                </div>
                <span className={`text-xs font-medium ${i < 3 ? "text-gray-300" : "text-gray-600"}`}>{step}</span>
              </div>
              {i < CHAIN_STEPS.length - 1 && (
                <div
                  className={`w-8 sm:w-12 h-px mt-[-18px] ${
                    i < 2 ? "bg-gradient-to-r from-brand-500/60 to-brand-500/30" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ─── Stats strip ──────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-24">
        <div className="glass gradient-border rounded-3xl grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/5 overflow-hidden">
          {STATS.map((s) => (
            <div key={s.label} className="px-6 py-7 text-center">
              <p className="text-3xl font-bold gradient-text tabular-nums">{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ─────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Why Veridian</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Provable provenance with the economics to run at planet scale.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div
              key={title}
              className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all duration-300 hover:border-white/[0.12] hover:-translate-y-1 hover:shadow-card-hover"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${bg} border border-white/5 flex items-center justify-center mb-5 transition-transform group-hover:scale-110`}
              >
                <Icon className={`w-5 h-5 ${color}`} strokeWidth={2} />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        <div className="relative overflow-hidden rounded-3xl glass gradient-border px-8 py-16 text-center">
          <div className="absolute inset-0 -z-10 bg-hero-radial" />
          <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-6 shadow-glow animate-float">
            <Link2 className="w-7 h-7 text-ink-950 rotate-45" strokeWidth={2.5} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Open-Source &amp; Permissionless</h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto leading-relaxed">
            Veridian is MIT-licensed. Fork it, extend it, deploy your own instance. The contract code is
            public and auditable on-chain.
          </p>
          <a href="https://github.com/veridian-protocol/veridian" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="lg">
              View on GitHub <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
