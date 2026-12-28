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

  // 1) تحويل params / searchParams في الأنواع إلى Promise<...> إذا لم تكن كذلك
  s = s.replace(
    /\b(params|searchParams)(\?)?\s*:\s*(?!Promise<)(\{[^{}]*\})/g,
    "$1$2: Promise<$3>"
  );

  // 2) إذا كانت الدالة تستقبل ({ params }: Props) أو ({ params }: { ... }) وتستخدم params بدون paramsPromise
  // سنضمن وجود const params = await paramsPromise; إذا استخدمت params.
  const fnRe = /export\s+(default\s+)?async\s+function\s+(\w+)\s*\(([^)]*)\)\s*/g;
  const matches = [];
  let m;
  while ((m = fnRe.exec(s)) !== null) {
    matches.push({ index: m.index, full: m[0], closeIdx: fnRe.lastIndex });
  }

  for (let i = matches.length - 1; i >= 0; i--) {
    const info = matches[i];
    let paramsSection = info.full.match(/\(([^)]*)\)/)?.[1] || "";

    if (!/\bparams\b|\bsearchParams\b/.test(paramsSection)) continue;

    // تحويل { params } إلى { params: paramsPromise }
    let newParamsSection = paramsSection;
    if (/\bparams\b(?!\s*:)/.test(newParamsSection)) {
      newParamsSection = newParamsSection.replace(/\bparams\b(?!\s*:)/, "params: paramsPromise");
    }
    if (/\bsearchParams\b(?!\s*:)/.test(newParamsSection)) {
      newParamsSection = newParamsSection.replace(/\bsearchParams\b(?!\s*:)/, "searchParams: searchParamsPromise");
    }

    // إذا كان params: { ... } داخل الأقواس، حوّله لـ Promise
    newParamsSection = newParamsSection.replace(
      /\b(params|searchParams)\s*:\s*\{([^{}]*)\}/g,
      "$1: paramsPromise as any" // سنعتمد على paramPromises بدلاً من type inline
    );
    // الأفضل: إزالة النوع المباشر إن كان { params }: { params: { ... } } لأنه يسبب تعارض
    newParamsSection = newParamsSection.replace(/\bparams\s*:\s*Promise<[^>]+>/g, "params: paramsPromise");
    newParamsSection = newParamsSection.replace(/\bsearchParams\s*:\s*Promise<[^>]+>/g, "searchParams: searchParamsPromise");

    const newHeader = info.full.replace(/\([^)]*\)/, `(${newParamsSection})`);

    // موقع بداية جسم الدالة {
    let bracePos = info.closeIdx;
    while (bracePos < s.length && s[bracePos] !== "{") bracePos++;
    if (bracePos >= s.length) continue;

    // تحقق مما إذا كانت الدالة تستخدم params. أو searchParams. مباشرة
    const bodyUntilNextExport = s.slice(bracePos + 1, bracePos + 2000);
    let inject = "";
    const usesParamsDot = /\bparams\.(locale|id|slug)\b/.test(bodyUntilNextExport);
    const usesSpDot = /\bsearchParams\./.test(bodyUntilNextExport);

    const hasConstParams = /const\s+params\s*=/.test(bodyUntilNextExport);
    const hasConstSp = /const\s+searchParams\s*=/.test(bodyUntilNextExport);

    if (/\bparams\b/.test(newParamsSection) && !hasConstParams && usesParamsDot) {
      inject += "\n  const params = await paramsPromise;";
    }
    if (/\bsearchParams\b/.test(newParamsSection) && !hasConstSp && usesSpDot) {
      inject += "\n  const searchParams = await searchParamsPromise;";
    }

    s = s.slice(0, info.index) + newHeader + s.slice(info.closeIdx, bracePos + 1) + inject + s.slice(bracePos + 1);
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    changed++;
    console.log("✅ تم إصلاح:", file);
  }
}
console.log(`\n🎉 تم تعديل ${changed} ملف`);
