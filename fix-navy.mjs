import fs from "fs";

// إضافة navy-800 وبقية التدرجات إلى tailwind.config.ts
fs.writeFileSync("tailwind.config.ts", `import type { Config } from "tailwindcss";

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
        gold: "#d4af37",
        silver: "#f5f7fa",
      },
    },
  },
  plugins: [],
};

export default config;
`);
console.log("✅ تم إضافة navy-800 وبقية التدرجات إلى tailwind.config.ts");
