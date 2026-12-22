import fs from "fs";

// 1) فحص إصدار Tailwind
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const twVer = deps.tailwindcss || "";
const isV4 = /^[\^~]?4/.test(twVer) || !!deps["@tailwindcss/postcss"];
console.log("Tailwind:", twVer || "غير موجود", isV4 ? "(v4)" : "(v3)");

// 2) إصلاح tailwind.config
const twPath = ["tailwind.config.ts", "tailwind.config.js"].find((p) => fs.existsSync(p));
if (!twPath) {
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
  console.log("✅ تم إنشاء tailwind.config.ts");
} else {
  let tw = fs.readFileSync(twPath, "utf8");
  if (!/navy/.test(tw)) {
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
    console.log("✅ تم إعادة كتابة tailwind.config.ts (كان ينقصه الألوان)");
  } else {
    if (!/darkMode\s*:/.test(tw)) {
      tw = tw.replace(/\{/, '{\n  darkMode: "class",');
    }
    if (!/src\/\*\*\/\*/.test(tw)) {
      if (/content\s*:\s*\[/.test(tw)) {
        tw = tw.replace(/content\s*:\s*\[/, 'content: [\n    "./src/**/*.{js,ts,jsx,tsx,mdx}",');
      } else {
        tw = tw.replace(/\{/, '{\n  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],');
      }
    }
    fs.writeFileSync(twPath, tw);
    console.log("✅ تم تحديث", twPath);
  }
}

// 3) إصلاح postcss.config.mjs
const hasAuto = fs.existsSync("node_modules/autoprefixer");
if (isV4) {
  fs.writeFileSync("postcss.config.mjs", `export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
`);
  console.log("✅ postcss.config.mjs (Tailwind v4)");
} else {
  fs.writeFileSync("postcss.config.mjs", `export default {
  plugins: {
    tailwindcss: {},
${hasAuto ? "    autoprefixer: {}," : ""}
  },
};
`);
  console.log("✅ postcss.config.mjs (Tailwind v3)");
}

// 4) إصلاح globals.css
const cssPath = "src/app/globals.css";
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";

// حذف الأسطر التي تحتوي على text-navy/ بدون escape
css = css.split("\n").filter((line) => !/text-navy\/\d+/.test(line)).join("\n");
// حذف كتلة DOIT_DARK_TEXT_FIX القديمة إن وُجدت
css = css.replace(/\/\* DOIT_DARK_TEXT_FIX \*\/[\s\S]*?\/\* DOIT_DARK_TEXT_FIX_END \*\//g, "");

// إزالة أوامر tailwind القديمة من مكانها لإعادة وضعها بالأعلى
css = css.replace(/@tailwind\s+(base|components|utilities)\s*;/gi, "").trim();
css = css.replace(/@import\s+["']tailwindcss["'];?/gi, "").trim();

const head = isV4
  ? `@import "tailwindcss";\n\n`
  : `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n`;

const safeDark = `
/* DOIT_DARK_FIX */
::selection {
  background-color: #d4af37 !important;
  color: #0a2a5e !important;
}
html.dark option {
  background-color: #0f172a !important;
  color: #f8fafc !important;
}
html.dark input:-webkit-autofill,
html.dark textarea:-webkit-autofill,
html.dark select:-webkit-autofill {
  -webkit-text-fill-color: #f8fafc !important;
  -webkit-box-shadow: 0 0 0 1000px #0f172a inset !important;
  caret-color: #f8fafc !important;
}
html.dark input:focus,
html.dark textarea:focus,
html.dark select:focus {
  background-color: #131c31 !important;
  color: #ffffff !important;
  border-color: #d4af37 !important;
}
html.dark input::placeholder,
html.dark textarea::placeholder {
  color: #94a3b8 !important;
}
`;

fs.writeFileSync(cssPath, head + css + "\n" + safeDark);
console.log("✅ تم إصلاح src/app/globals.css");

// 5) التأكد من استيراد globals.css
for (const lp of ["src/app/[locale]/layout.tsx", "src/app/layout.tsx"]) {
  if (!fs.existsSync(lp)) continue;
  let s = fs.readFileSync(lp, "utf8");
  if (!/globals\.css/.test(s)) {
    const rel = lp.includes("[locale]") ? "../globals.css" : "./globals.css";
    s = `import "${rel}";\n` + s;
    fs.writeFileSync(lp, s);
    console.log("✅ تم إضافة استيراد globals.css في", lp);
  } else {
    console.log("ℹ️ globals.css مستورد مسبقاً في", lp);
  }
}
