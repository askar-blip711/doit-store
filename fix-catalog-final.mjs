import fs from "fs";
import path from "path";

function findMatching(s, start, open, close) {
  let depth = 0, quote = null;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else {
      if (c === '"' || c === "'" || c === "`") quote = c;
      else if (c === open) depth++;
      else if (c === close) {
        depth--;
        if (depth === 0) return i;
      }
    }
  }
  return -1;
}

// 1) إصلاح src/app/[locale]/products/page.tsx
const catalogPath = "src/app/[locale]/products/page.tsx";
if (fs.existsSync(catalogPath)) {
  let s = fs.readFileSync(catalogPath, "utf8");
  const idx = s.indexOf("export default async function");
  if (idx !== -1) {
    const openP = s.indexOf("(", idx);
    const closeP = findMatching(s, openP, "(", ")");
    if (openP !== -1 && closeP !== -1) {
      const cleanParams = `({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
})`;
      s = s.slice(0, openP) + cleanParams + s.slice(closeP + 1);

      const brace = s.indexOf("{", openP + cleanParams.length);
      if (brace !== -1) {
        let after = s.slice(brace + 1);
        // إزالة أسطر await القديمة في بداية الدالة لمنع التكرار
        after = after.replace(/^\s*const\s+\{[^}]*\}\s*=\s*await\s+paramsPromise;\s*\r?\n/gm, "");
        after = after.replace(/^\s*const\s+params\s*=\s*await\s+paramsPromise;\s*\r?\n/gm, "");
        after = after.replace(/^\s*const\s+searchParams\s*=\s*await\s+searchParamsPromise;\s*\r?\n/gm, "");
        const inject = "\n  const { locale } = await paramsPromise;\n  const searchParams = await searchParamsPromise;\n";
        s = s.slice(0, brace + 1) + inject + after;
      }
    }
  }
  fs.writeFileSync(catalogPath, s);
  console.log("✅ تم إصلاح src/app/[locale]/products/page.tsx");
}

// 2) تنظيف بقايا السكربتات في كل ملفات src
function walk(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

const files = walk("src");
let cleaned = 0;

for (const file of files) {
  if (file === catalogPath) continue;
  let s = fs.readFileSync(file, "utf8");
  const before = s;

  // إصلاح أي أثر لـ "paramsPromise as any" داخل الأنواع
  s = s.replace(/\bparams\s*:\s*paramsPromise\s+as\s+any\b/g, "params: Promise<any>");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\s+as\s+any\b/g, "searchParams: Promise<any>");
  s = s.replace(/\bparams\s*:\s*paramsPromise\s*;/g, "params: Promise<any>;");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\s*;/g, "searchParams: Promise<any>;");

  // تحويل searchParams غير المتزامن إلى Promise
  s = s.replace(
    /\bsearchParams(\?)?\s*:\s*(?!Promise<)(Record<[^>]+>|\{[^{}]*\})/g,
    "searchParams$1: Promise<$2>"
  );

  if (s !== before) {
    fs.writeFileSync(file, s);
    cleaned++;
    console.log("✅ تم تنظيف:", file);
  }
}
console.log(`\n🎉 تم تنظيف ${cleaned} ملف إضافي`);
