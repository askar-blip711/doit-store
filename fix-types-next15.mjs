import fs from "fs";
import path from "path";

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
let fixed = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  // 1) إصلاح نوع params: paramsPromise -> params: Promise<any>
  s = s.replace(/\bparams\s*:\s*paramsPromise\b/g, "params: Promise<any>");

  // 2) إصلاح نوع searchParams: searchParamsPromise -> searchParams: Promise<any>
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\b/g, "searchParams: Promise<any>");

  // 3) إصلاح أي بقايا params: paramsPromise as any
  s = s.replace(/\bparams\s*:\s*paramsPromise\s+as\s+any\b/g, "params: Promise<any>");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\s+as\s+any\b/g, "searchParams: Promise<any>");

  // 4) إذا كانت الدالة تستخدم paramsPromise ولم يكن params معلناً في التوقيع، أضف params: paramsPromise
  // (للأمان، لكن غالباً موجود)

  // 5) إصلاح أي حالة كُتب فيها paramsPromise داخل تعريف Props أو interface
  s = s.replace(/\bparams\s*:\s*paramsPromise\s*;/g, "params: Promise<any>;");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\s*;/g, "searchParams: Promise<any>;");

  if (s !== orig) {
    fs.writeFileSync(file, s);
    fixed++;
    console.log("✅ تم إصلاح:", file);
  }
}

console.log(`\n🎉 تم إصلاح ${fixed} ملف`);
