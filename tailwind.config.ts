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
        // Core brand palette
        charcoal:   { DEFAULT: "#1a1a1a", 800: "#222222", 900: "#111111" },
        brass:      { DEFAULT: "#c9963a", light: "#e2b05a", dark: "#9a7228" },
        cream:      { DEFAULT: "#f5f0e8", warm: "#ede6d8" },
        burgundy:   { DEFAULT: "#8b1a2a", light: "#a8263a" },
        slate:      { DEFAULT: "#2e2e2e", light: "#3a3a3a" },
      },
      fontFamily: {
        display:  ["var(--font-playfair)", "Georgia", "serif"],
        heading:  ["var(--font-oswald)", "Impact", "sans-serif"],
        body:     ["var(--font-lato)", "system-ui", "sans-serif"],
        mono:     ["var(--font-courier)", "monospace"],
      },
      backgroundImage: {
        "grain": "url('/images/noise.png')",
        "hero-pattern": "url('/images/hero-bg.jpg')",
      },
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "stripe-scroll": {
          "0%":   { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "60px 60px" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up":       "fade-up 0.7s ease forwards",
        "fade-in":       "fade-in 0.5s ease forwards",
        "stripe-scroll": "stripe-scroll 3s linear infinite",
        shimmer:         "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
