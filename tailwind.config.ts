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
        bg:        "var(--bg)",
        ink:       "var(--ink)",
        paper:     "var(--paper)",
        yellow:    "var(--c-yellow)",
        pink:      "var(--c-pink)",
        coral:     "var(--c-coral)",
        mint:      "var(--c-mint)",
        sky:       "var(--c-sky)",
        lavender:  "var(--c-lavender)",
        lime:      "var(--c-lime)",
        red:       "var(--c-red)",
        green:     "var(--c-green)",
      },
      fontFamily: {
        sans: ["var(--font-grotesk)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        sm: "3px 3px 0 0 var(--shadow)",
        md: "5px 5px 0 0 var(--shadow)",
        lg: "8px 8px 0 0 var(--shadow)",
        xl: "12px 12px 0 0 var(--shadow)",
      },
      borderRadius: {
        none: "0",
        soft: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
