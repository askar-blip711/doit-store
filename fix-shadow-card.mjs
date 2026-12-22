import fs from "fs";

const configContent = `import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0a2a5e",
          50: "#eef2f9",
          100: "#d9e3f3",
          200: "#b3c7e6",
          300: "#8daad9",
          400: "#668dcc",
          500: "#3f70bf",
          600: "#2858a3",
          700: "#1d4587",
          800: "#12326b",
          900: "#0a2a5e",
          950: "#061b3d",
        },
        gold: {
          DEFAULT: "#d4af37",
          light: "#e6c96a",
          dark: "#b8952c",
        },
        silver: "#f5f7fa",
      },
      boxShadow: {
        card: "0 2px 10px rgba(0, 0, 0, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
`;

fs.writeFileSync("tailwind.config.ts", configContent);
console.log("✅ تم إضافة shadow-card إلى tailwind.config.ts");
