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

  // 1) إصلاح التفكيك لـ params + searchParams معاً
  s = s.replace(
    /\{\s*params\s*:\s*Promise<[^>]+>\s*,\s*searchParams\s*:\s*Promise<[^>]+>\s*\}\s*:/g,
    "{ params: paramsPromise, searchParams: searchParamsPromise }:"
  );
  s = s.replace(
    /\{\s*searchParams\s*:\s*Promise<[^>]+>\s*,\s*params\s*:\s*Promise<[^>]+>\s*\}\s*:/g,
    "{ searchParams: searchParamsPromise, params: paramsPromise }:"
  );

  // 2) إصلاح التفكيك لـ params فقط
  s = s.replace(
    /\{\s*params\s*:\s*Promise<[^>]+>\s*\}\s*:/g,
    "{ params: paramsPromise }:"
  );

  // 3) إصلاح التفكيك لـ searchParams فقط
  s = s.replace(
    /\{\s*searchParams\s*:\s*Promise<[^>]+>\s*\}\s*:/g,
    "{ searchParams: searchParamsPromise }:"
  );

  // 4) إصلاح أي تفكيك فيه params: paramsPromise مكرر أو غير صحيح
  s = s.replace(/\bparams\s*:\s*paramsPromise\b/g, "params: paramsPromise");
  s = s.replace(/\bsearchParams\s*:\s*searchParamsPromise\b/g, "searchParams: searchParamsPromise");

  // 5) إذا استُخدم paramsPromise في الجسم بينما التفكيك يستخدم { params } فقط، نحوّل paramsPromise إلى params
  if (/\bawait\s+paramsPromise\b/.test(s) && /\{\s*params\s*(?::\s*paramsPromise)?\s*\}\s*:/.test(s) && !/\bparams\s*:\s*paramsPromise\b/.test(s)) {
    s = s.replace(/\bparamsPromise\b/g, "params");
  }
  if (/\bawait\s+searchParamsPromise\b/.test(s) && /\{\s*searchParams\s*(?::\s*searchParamsPromise)?\s*\}\s*:/.test(s) && !/\bsearchParams\s*:\s*searchParamsPromise\b/.test(s)) {
    s = s.replace(/\bsearchParamsPromise\b/g, "searchParams");
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    fixed++;
    console.log("✅ تم إصلاح:", file);
  }
}

console.log(`\n🎉 تم إصلاح ${fixed} ملف`);
