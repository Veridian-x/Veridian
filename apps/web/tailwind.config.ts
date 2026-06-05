import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          950: "#052e16",
        },
        stellar: {
          blue:  "#0078D4",
          black: "#0A0A0A",
          white: "#F8F9FA",
        },
        chain: {
          pending:   "#f59e0b",
          verified:  "#10b981",
          flagged:   "#ef4444",
          transit:   "#6366f1",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      backgroundImage: {
        "chain-gradient": "linear-gradient(135deg, #0f172a 0%, #064e3b 50%, #0f172a 100%)",
        "card-glow": "radial-gradient(circle at 50% 0%, rgba(34,197,94,0.12) 0%, transparent 70%)",
      },
      animation: {
        "pulse-slow":   "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "chain-flow":   "chainFlow 2s ease-in-out infinite",
        "scan-line":    "scanLine 2s linear infinite",
      },
      keyframes: {
        chainFlow: {
          "0%, 100%": { opacity: "0.4", transform: "translateX(-4px)" },
          "50%":      { opacity: "1",   transform: "translateX(4px)"  },
        },
        scanLine: {
          "0%":   { top: "0%" },
          "100%": { top: "100%" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
