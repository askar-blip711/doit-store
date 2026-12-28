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
let changed = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  // 1) استبدال استخدامات cookies() و headers() المباشرة
  s = s.replace(/\bcookies\(\)\.(set|get|delete|has|getAll)\b/g, "(await cookies()).$1");
  s = s.replace(/\bheaders\(\)\.(get|has|entries|keys|values)\b/g, "(await headers()).$1");
  s = s.replace(/const\s+(\w+)\s*=\s*cookies\(\)\s*;/g, "const $1 = await cookies();");
  s = s.replace(/const\s+(\w+)\s*=\s*headers\(\)\s*;/g, "const $1 = await headers();");

  // 2) إصلاح أي كتابة لـ await cookies() داخل دالة غير async
  // نبحث عن تعريفات الدوال ونتأكد من وجود async إن احتوت الجسم على await
  const fnRe = /export\s+(default\s+)?(async\s+)?function\s+(\w+)\s*\([^)]*\)\s*\{/g;
  let m;
  const fns = [];
  while ((m = fnRe.exec(s)) !== null) {
    fns.push({ start: m.index, headerEnd: fnRe.lastIndex, isAsync: !!m[2], full: m[0] });
  }

  // نفحص من الخلف للأمام حتى لا تتغير المواقع
  for (let i = fns.length - 1; i >= 0; i--) {
    const fn = fns[i];
    if (fn.isAsync) continue;
    const bodyStart = fn.headerEnd;
    let depth = 1, j = bodyStart;
    while (j < s.length && depth > 0) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}") depth--;
      j++;
    }
    const body = s.slice(bodyStart, j);
    if (/await\s+cookies\(\)|await\s+headers\(\)|\(await\s+cookies\(\)\)|\(await\s+headers\(\)\)/.test(body)) {
      // أضف async بعد export default أو export
      const newHeader = fn.full.replace(/export\s+(default\s+)?function/, (mm, def) => `export ${def || ""}async function`);
      s = s.slice(0, fn.start) + newHeader + s.slice(fn.headerEnd);
    }
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    changed++;
    console.log("✅ تم تحديث:", file);
  }
}

console.log(`\n🎉 إجمالي الملفات المعدلة: ${changed}`);
