import fs from "fs";
import path from "path";
import { execSync } from "child_process";

// 1) استرجاع src/lib/queries.ts من آخر commit في Git إن وُجد، لأنه لم يكن يحتاج تعديل Next 15
try {
  const orig = execSync("git show HEAD:src/lib/queries.ts", { encoding: "utf8" });
  if (orig && orig.includes("CatalogParams")) {
    fs.writeFileSync("src/lib/queries.ts", orig);
    console.log("✅ تم استرجاع src/lib/queries.ts من Git بنجاح");
  }
} catch (e) {
  console.log("ℹ️ لم نتمكن من استرجاع queries.ts من Git، سنصلحه بالـ regex");
  if (fs.existsSync("src/lib/queries.ts")) {
    let q = fs.readFileSync("src/lib/queries.ts", "utf8");
    q = q.replace(/params:\s*paramsPromise:\s*CatalogParams/g, "params: CatalogParams");
    q = q.replace(/params:\s*paramsPromise/g, "params: CatalogParams");
    fs.writeFileSync("src/lib/queries.ts", q);
    console.log("✅ تم إصلاح src/lib/queries.ts يدوياً");
  }
}

// 2) إصلاح أي دوال عادية تأثرت خارج مجلدات الصفحات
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

const files = [...walk("src/lib"), ...walk("src/components"), "src/app/actions.ts", "src/app/security-actions.ts"].filter(f => fs.existsSync(f));
let fixed = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  // إزالة أي params: paramsPromise: Type أو searchParams: searchParamsPromise: Type
  s = s.replace(/\bparams\s*:\s*paramsPromise\s*:\s*([A-Za-z0-9_<>\[\]{}| ]+)/g, "params: $1");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\s*:\s*([A-Za-z0-9_<>\[\]{}| ]+)/g, "searchParams: $1");

  // إزالة paramsPromise من التوقيعات العادية إن وجدت
  s = s.replace(/\bparams\s*:\s*paramsPromise\b/g, "params: any");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\b/g, "searchParams: any");

  if (s !== orig) {
    fs.writeFileSync(file, s);
    fixed++;
    console.log("✅ تم تنظيف:", file);
  }
}

console.log(`\n🎉 تم تنظيف ${fixed} ملف`);
