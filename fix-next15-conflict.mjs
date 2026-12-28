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

const files = walk("src/app");
let count = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  // 1) دمج const params = await paramsPromise; مع التفكيك التالي مباشرة
  // أو إزالة const params الوسيط إذا كان هناك متغير محلي params
  s = s.replace(
    /const params = await paramsPromise;\s*\n\s*const\s*\{([^}]+)\}\s*=\s*params;/g,
    "const { $1 } = await paramsPromise;"
  );
  s = s.replace(
    /const searchParams = await searchParamsPromise;\s*\n\s*const\s*\{([^}]+)\}\s*=\s*searchParams;/g,
    "const { $1 } = await searchParamsPromise;"
  );

  // 2) إذا كان الملف يحتوي متغير params محلي آخر (مثل parseCatalogParams)، احذف السطر الوسيط
  if (/const\s+params\s*=\s*parseCatalogParams/.test(s) || /const\s+params\s*=\s*(?!await paramsPromise)/.test(s)) {
    // إذا كان هناك تفكيك params لكن الملف يستخدم params محلياً
    // نحول const params = await paramsPromise; + const { locale } = params; إلى تفكيك مباشر
    s = s.replace(
      /const params = await paramsPromise;\s*\n\s*const\s*\{([^}]+)\}\s*=\s*params;/g,
      "const { $1 } = await paramsPromise;"
    );
    // احذف السطر الوسيط إن بقي
    s = s.replace(/const params = await paramsPromise;\s*\n?/g, "");
    // استبدل أي استخدام لـ params.locale أو params.id داخل نفس الملف بـ (await paramsPromise).locale
    // لكن فقط إذا لم يكن المتغير params هو المحلي في الكاتالوج
  }

  // 3) إذا بقي const { locale } = params; بدون params، صححها
  if (!/const params = await paramsPromise;/.test(s) && /const\s*\{[^}]+\}\s*=\s*params;/.test(s)) {
    s = s.replace(/const\s*\{([^}]+)\}\s*=\s*params;/g, "const { $1 } = await paramsPromise;");
  }
  if (!/const searchParams = await searchParamsPromise;/.test(s) && /const\s*\{[^}]+\}\s*=\s*searchParams;/.test(s)) {
    s = s.replace(/const\s*\{([^}]+)\}\s*=\s*searchParams;/g, "const { $1 } = await searchParamsPromise;");
  }

  // 4) إذا كان الملف يستخدم params.locale / params.id مباشرة بدون تفكيك، أضف const params = await paramsPromise; فقط إذا لم يكن هناك تعارض
  const hasDirectParamsUse = /\bparams\.(locale|id|slug)\b/.test(s);
  if (hasDirectParamsUse && !/const params = await paramsPromise;/.test(s) && !/const params = parseCatalogParams/.test(s)) {
    s = s.replace(/(async function \w+\([\s\S]*?\)\s*\{)/, "$1\n  const params = await paramsPromise;");
  }

  // 5) نفس الشيء لـ searchParams إذا لم يكن معرفاً
  const hasDirectSpUse = /\bsearchParams\./.test(s);
  if (hasDirectSpUse && !/const searchParams = await searchParamsPromise;/.test(s) && !/const searchParams =/.test(s)) {
    s = s.replace(/(async function \w+\([\s\S]*?\)\s*\{)/, "$1\n  const searchParams = await searchParamsPromise;");
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    count++;
    console.log("✅ تم تنظيف:", file);
  }
}

console.log(`\n🎉 تم تنظيف ${count} ملف`);
