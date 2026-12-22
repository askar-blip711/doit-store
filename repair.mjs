import fs from "fs";

// 1) إصلاح globals.css
const cssPath = "src/app/globals.css";
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";

css = css.replace(/@tailwind\s+base\s*;/gi, "");
css = css.replace(/@tailwind\s+components\s*;/gi, "");
css = css.replace(/@tailwind\s+utilities\s*;/gi, "");
css = css.replace(/@import\s+["']tailwindcss["'];?/gi, "");
css = css.replace(/text-navy\/\d+/g, "text-navy");

const header = `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n`;
const components = `
@layer components {
  .container { width: 100%; max-width: 1280px; margin-left: auto; margin-right: auto; padding-left: 1rem; padding-right: 1rem; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 0.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
  .input { width: 100%; border: 1px solid #cbd5e1; border-radius: 0.5rem; padding: 0.55rem 0.75rem; font-size: 0.9rem; background: #fff; color: #0f172a; }
  .input:focus { outline: none; border-color: #0a2a5e; box-shadow: 0 0 0 2px rgba(10,42,94,0.15); }
  .label { display: block; margin-bottom: 0.35rem; font-size: 0.8rem; font-weight: 700; color: #0a2a5e; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; border-radius: 0.5rem; padding: 0.55rem 1rem; font-weight: 700; font-size: 0.9rem; cursor: pointer; }
  .btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; border-radius: 0.5rem; padding: 0.55rem 1rem; font-weight: 700; font-size: 0.9rem; background: #0a2a5e; color: #fff; }
  .btn-primary:hover { opacity: 0.92; }
  .btn-outline { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; border-radius: 0.5rem; padding: 0.55rem 1rem; font-weight: 700; font-size: 0.9rem; border: 1px solid #cbd5e1; color: #0a2a5e; background: #fff; }
  .section-title { font-size: 1.35rem; font-weight: 800; color: #0a2a5e; margin-bottom: 1rem; }
}

::selection { background: #d4af37 !important; color: #0a2a5e !important; }
html.dark body { background: #0b1220 !important; color: #f1f5f9 !important; }
html.dark .card { background: #131c31 !important; border-color: #24324d !important; color: #f1f5f9 !important; }
html.dark .input { background: #0f172a !important; color: #f8fafc !important; border-color: #334155 !important; }
html.dark .label { color: #e2e8f0 !important; }
html.dark .section-title { color: #f8fafc !important; }
html.dark .btn-primary { background: #1e3a8a !important; color: #fff !important; }
html.dark .btn-outline { background: #0f172a !important; color: #e2e8f0 !important; border-color: #334155 !important; }
`;

fs.writeFileSync(cssPath, header + components + "\n" + css);
console.log("✅ globals.css repaired");

// 2) إصلاح postcss.config.mjs
fs.writeFileSync("postcss.config.mjs", `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`);
console.log("✅ postcss.config.mjs ready");

// 3) إصلاح tailwind.config.ts
fs.writeFileSync("tailwind.config.ts", `import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0a2a5e", 50: "#eef2f9", 100: "#d9e3f3" },
        gold: "#d4af37",
        silver: "#f5f7fa",
      },
    },
  },
  plugins: [],
};
export default config;
`);
console.log("✅ tailwind.config.ts ready");
