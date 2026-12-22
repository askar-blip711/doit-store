import fs from "fs";

// 1) تأكد أن globals.css يبدأ بأوامر Tailwind
const cssPath = "src/app/globals.css";
let css = fs.readFileSync(cssPath, "utf8");
css = css.replace(/@tailwind\s+(base|components|utilities)\s*;/gi, "").trim();
css = "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n" + css;
fs.writeFileSync(cssPath, css);
console.log("✅ globals.css");

// 2) تأكد من استيراد globals.css في [locale]/layout.tsx
const lp = "src/app/[locale]/layout.tsx";
let s = fs.readFileSync(lp, "utf8");

// إزالة أي استيراد قديم خاطئ أو مكرر لـ globals.css
s = s.replace(/^\s*import\s+["'][^"']*globals\.css["'];?\s*$/gm, "");

// إضافة الاستيراد الصحيح في أعلى الملف
s = `import "../globals.css";\n` + s;
fs.writeFileSync(lp, s);
console.log("✅ import ../globals.css added to [locale]/layout.tsx");
