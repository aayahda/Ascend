import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-deep":       "var(--bg-deep)",
        "bg-card":       "var(--bg-card)",
        "bg-card-hover": "var(--bg-card-hover)",
        border:          "var(--border)",
        "border-glow":   "var(--border-glow)",
        "violet-300":    "var(--violet-300)",
        "violet-400":    "var(--violet-400)",
        "violet-500":    "var(--violet-500)",
        "violet-600":    "var(--violet-600)",
        "rose-400":      "var(--rose-400)",
        "rose-600":      "var(--rose-600)",
        "text-primary":  "var(--text-primary)",
        "text-muted":    "var(--text-muted)",
        "text-dim":      "var(--text-dim)",
      },
      fontFamily: {
        sans:     ["var(--font-inter)", "sans-serif"],
        orbitron: ["var(--font-orbitron)", "monospace"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        "glow-violet": "0 0 20px rgb(139 92 246 / 0.35)",
        "glow-violet-sm": "0 0 10px rgb(139 92 246 / 0.25)",
        "glow-rose": "0 0 20px rgb(225 29 72 / 0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
