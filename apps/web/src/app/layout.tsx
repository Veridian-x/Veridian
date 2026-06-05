import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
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
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans bg-gray-950 text-gray-100 antialiased`}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-600">
              Veridian — Open-source supply chain transparency on{" "}
              <a href="https://stellar.org" target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:text-brand-400">
                Stellar
              </a>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
