import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";
import { Link2 } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://veridian.xyz"),
  title: {
    default: "Veridian | Blockchain Supply Chain Tracker",
    template: "%s | Veridian",
  },
  description:
    "Transparent, tamper-proof product tracking from origin to consumer — anchored immutably on the Stellar blockchain.",
  keywords: ["supply chain", "blockchain", "stellar", "soroban", "product tracking", "transparency", "veridian"],
  openGraph: {
    title: "Veridian",
    description: "Transparent, tamper-proof supply chain tracking on Stellar",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans bg-ink-950 text-gray-200 antialiased selection:bg-brand-500/30`}
      >
        <Providers>
          <div className="app-backdrop min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-white/5 mt-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-brand-gradient flex items-center justify-center shadow-glow-sm">
                    <Link2 className="w-3.5 h-3.5 text-ink-950 rotate-45" strokeWidth={2.5} />
                  </div>
                  <span className="text-sm font-semibold text-gray-300 tracking-tight">
                    Veri<span className="gradient-text">dian</span>
                  </span>
                </div>
                <p className="text-xs text-gray-500 text-center">
                  Open-source supply chain transparency on{" "}
                  <a
                    href="https://stellar.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    Stellar
                  </a>
                  {" · "}
                  Secured by Soroban
                </p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
