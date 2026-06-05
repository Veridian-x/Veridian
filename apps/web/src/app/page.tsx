import Link from "next/link";
import { ArrowRight, ShieldCheck, Globe, Zap, Lock, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: ShieldCheck,
    title:  "Immutable Verification",
    desc:   "Every product event is anchored on the Stellar blockchain — tamper-proof and permanently auditable.",
    color:  "text-green-400",
    bg:     "bg-green-400/10",
  },
  {
    icon: Globe,
    title: "Global Transparency",
    desc:  "Anyone with a product ID can verify the entire chain of custody across borders and jurisdictions.",
    color: "text-blue-400",
    bg:    "bg-blue-400/10",
  },
  {
    icon: Zap,
    title: "Near-Zero Cost",
    desc:  "Stellar's 3-5 second finality and sub-cent transaction fees make per-event recording economically viable.",
    color: "text-yellow-400",
    bg:    "bg-yellow-400/10",
  },
  {
    icon: Lock,
    title: "Soroban Smart Contracts",
    desc:  "Business logic lives in auditable Rust contracts deployed on Stellar's Soroban VM — no centralized backend trust required.",
    color: "text-purple-400",
    bg:    "bg-purple-400/10",
  },
];

export default function HomePage() {
  return (
    <div className="supply-gradient min-h-screen">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/5 text-brand-400 text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-slow" />
          Powered by Stellar · Soroban Smart Contracts
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-6">
          Trust the{" "}
          <span className="text-brand-400 glow-text">Chain</span>
          <br />Not the Claim
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Supply-Link anchors every product event — manufacture, ship, inspect, deliver — immutably on the
          Stellar blockchain. Consumers verify. Counterfeits die.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/track">
            <Button size="lg">
              Track a Product <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              Register Product
            </Button>
          </Link>
        </div>

        {/* Chain visual */}
        <div className="mt-20 flex items-center justify-center gap-3 flex-wrap">
          {["Manufactured", "QC Passed", "Packaged", "Shipped", "Delivered"].map((step, i) => (
            <div key={step} className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold
                  ${i < 3 ? "border-brand-500 bg-brand-500/10 text-brand-400" : "border-gray-700 bg-gray-800/40 text-gray-600"}`}>
                  {i + 1}
                </div>
                <span className={`text-xs font-medium ${i < 3 ? "text-gray-300" : "text-gray-600"}`}>{step}</span>
              </div>
              {i < 4 && (
                <div className={`w-8 h-px mt-[-18px] ${i < 2 ? "bg-brand-500/60" : "bg-gray-700"}`} />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div key={title} className="rounded-xl border border-gray-800 bg-gray-900/40 p-6 hover:border-gray-700 transition-colors">
              <div className={`w-11 h-11 rounded-lg ${bg} flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-gray-800 py-20 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-500/30">
            <Link2 className="w-7 h-7 text-white rotate-45" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Open-Source &amp; Permissionless</h2>
          <p className="text-gray-400 mb-8">
            Veridian is MIT-licensed. Fork it, extend it, deploy your own instance.
            The contract code is public and auditable on-chain.
          </p>
          <a
            href="https://github.com/veridian-protocol/veridian"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="lg">
              View on GitHub <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
