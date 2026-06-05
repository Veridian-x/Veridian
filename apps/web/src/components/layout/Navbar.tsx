"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { WalletButton } from "@/components/wallet/WalletButton";
import { Link2, LayoutDashboard, Search, PlusCircle, Settings } from "lucide-react";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard",  icon: LayoutDashboard },
  { href: "/track",     label: "Track",       icon: Search          },
  { href: "/register",  label: "Register",    icon: PlusCircle      },
  { href: "/admin",     label: "Admin",       icon: Settings        },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <Link2 className="w-4 h-4 text-white rotate-45" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">
            Supply<span className="text-brand-400">-Link</span>
          </span>
          <span className="hidden sm:inline text-xs text-gray-600 bg-gray-800 px-2 py-0.5 rounded-full font-mono">
            testnet
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-brand-500/10 text-brand-400"
                  : "text-gray-400 hover:text-white hover:bg-gray-800/60"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        <WalletButton />
      </div>
    </header>
  );
}
