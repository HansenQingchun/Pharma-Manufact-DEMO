import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e1a",
          elevated: "#111728",
          panel: "rgba(17, 23, 40, 0.55)",
        },
        cyan: {
          neon: "#00d4ff",
          dim: "#0099bb",
        },
        gold: {
          DEFAULT: "#ffb800",
          dim: "#aa7d00",
        },
        alert: {
          DEFAULT: "#ff5e3a",
          dim: "#aa3e25",
        },
        ok: "#22e3a3",
        warn: "#ffb800",
        ink: {
          DEFAULT: "#e6edf7",
          muted: "#8a96ad",
          dim: "#56627a",
        },
        border: {
          DEFAULT: "rgba(0, 212, 255, 0.18)",
          strong: "rgba(0, 212, 255, 0.35)",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        "glow-cyan": "0 0 24px rgba(0, 212, 255, 0.35), inset 0 0 0 1px rgba(0, 212, 255, 0.25)",
        "glow-cyan-lg": "0 0 48px rgba(0, 212, 255, 0.45), inset 0 0 0 1px rgba(0, 212, 255, 0.35)",
        "glow-gold": "0 0 24px rgba(255, 184, 0, 0.35), inset 0 0 0 1px rgba(255, 184, 0, 0.3)",
        "glow-red": "0 0 28px rgba(255, 94, 58, 0.5), inset 0 0 0 1px rgba(255, 94, 58, 0.4)",
        glass: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px)",
        "radial-cyan":
          "radial-gradient(circle at 30% 20%, rgba(0,212,255,0.12), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,184,0,0.08), transparent 55%)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(34, 227, 163, 0.6)" },
          "50%": { boxShadow: "0 0 0 8px rgba(34, 227, 163, 0)" },
        },
        "pulse-dot-red": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255, 94, 58, 0.7)" },
          "50%": { boxShadow: "0 0 0 10px rgba(255, 94, 58, 0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-out infinite",
        "pulse-dot-red": "pulse-dot-red 1.2s ease-out infinite",
        "slide-in-right": "slide-in-right 320ms ease-out",
        "fade-in": "fade-in 280ms ease-out",
        scan: "scan 4s linear infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
