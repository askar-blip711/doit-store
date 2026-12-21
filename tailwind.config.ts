import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1280px" } },
    extend: {
      colors: {
        navy: { DEFAULT: "#0A2A5E", 50: "#EEF3FB", 100: "#D6E2F5", 700: "#0A2A5E", 800: "#071F46", 900: "#04142E" },
        gold: { DEFAULT: "#D4AF37", light: "#E8CE73", dark: "#A8871F" },
        silver: "#F5F7FA",
      },
      fontFamily: {
        arabic: ["var(--font-cairo)", "var(--font-tajawal)", "sans-serif"],
        latin: ["var(--font-inter)", "var(--font-poppins)", "sans-serif"],
      },
      boxShadow: { card: "0 2px 12px rgba(10,42,94,0.08)" },
    },
  },
  plugins: [],
};

export default config;
