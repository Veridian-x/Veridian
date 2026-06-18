"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { WalletButton } from "@/components/wallet/WalletButton";
import { Link2, LayoutDashboard, Search, PlusCircle, Settings } from "lucide-react";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/track", label: "Track", icon: Search },
  { href: "/register", label: "Register", icon: PlusCircle },
  { href: "/admin", label: "Admin", icon: Settings },
];

const NETWORK = (process.env.NEXT_PUBLIC_STELLAR_NETWORK ?? "testnet").toLowerCase();

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5 flex-shrink-0">
          <div className="relative w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-glow-sm transition-transform duration-300 group-hover:scale-105">
            <Link2 className="w-4 h-4 text-ink-950 rotate-45" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-lg text-white tracking-tightest">
            Veri<span className="gradient-text">dian</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-brand-300 bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 rounded-full font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-glow-pulse" />
            {NETWORK}
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1 glass rounded-full p-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                  active
                    ? "text-ink-950 bg-brand-gradient shadow-glow-sm"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.5 : 2} />
                {label}
              </Link>
            );
          })}
        </nav>

        <WalletButton />
      </div>
    </header>
  );
}
