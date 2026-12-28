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

const files = walk("src/app");
let changedFiles = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  const re = /export\s+(default\s+)?(async\s+)?function\s+(\w+)\s*\(/g;
  const matches = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    matches.push({ index: m.index, text: m[0], isDefault: !!m[1], isAsync: !!m[2], name: m[3] });
  }

  for (let idx = matches.length - 1; idx >= 0; idx--) {
    const info = matches[idx];
    const openParen = info.index + info.text.length - 1;
    const closeParen = findMatching(s, openParen, "(", ")");
    if (closeParen === -1) continue;

    let bracePos = closeParen + 1;
    while (bracePos < s.length && s[bracePos] !== "{") bracePos++;
    if (bracePos >= s.length) continue;

    let paramList = s.slice(openParen + 1, closeParen);
    if (!/\bparams\b|\bsearchParams\b/.test(paramList)) continue;

    // تقسيم قائمة المعاملات إلى جزء التفكيك وجزء الأنواع عند أول :
    let topColon = -1, depth = 0, quote = null;
    for (let i = 0; i < paramList.length; i++) {
      const c = paramList[i];
      if (quote) {
        if (c === "\\") i++;
        else if (c === quote) quote = null;
      } else {
        if (c === '"' || c === "'" || c === "`") quote = c;
        else if (c === "{" || c === "(" || c === "[") depth++;
        else if (c === "}" || c === ")" || c === "]") depth--;
        else if (c === ":" && depth === 0) { topColon = i; break; }
      }
    }

    let destructPart = topColon !== -1 ? paramList.slice(0, topColon) : paramList;
    let typePart = topColon !== -1 ? paramList.slice(topColon + 1) : "";

    let inject = [];
    let handled = false;

    // معالجة params
    if (/\bparams\b/.test(destructPart) || /\bparams\b/.test(typePart)) {
      let inner = null;
      const innerMatch = destructPart.match(/\bparams\s*:\s*\{([^{}]*)\}/);
      if (innerMatch) {
        inner = innerMatch[1].trim();
        destructPart = destructPart.replace(/\bparams\s*:\s*\{[^{}]*\}/, "params: paramsPromise");
        handled = true;
      } else if (/\bparams\b(?!\s*Promise)/.test(destructPart) && !/paramsPromise/.test(destructPart)) {
        destructPart = destructPart.replace(/\bparams\b(?!\s*:)/, "params: paramsPromise");
        handled = true;
      }

      if (typePart && !/\bparams\s*:\s*Promise</.test(typePart)) {
        typePart = typePart.replace(/\bparams(\?)?\s*:\s*(\{[^{}]*\})/, "params$1: Promise<$2>");
      }

      if (handled) {
        inject.push("const params = await paramsPromise;");
        if (inner) inject.push(`const { ${inner} } = params;`);
      }
    }

    // معالجة searchParams
    if (/\bsearchParams\b/.test(destructPart) || /\bsearchParams\b/.test(typePart)) {
      let inner = null;
      const innerMatch = destructPart.match(/\bsearchParams\s*:\s*\{([^{}]*)\}/);
      if (innerMatch) {
        inner = innerMatch[1].trim();
        destructPart = destructPart.replace(/\bsearchParams\s*:\s*\{[^{}]*\}/, "searchParams: searchParamsPromise");
        handled = true;
      } else if (/\bsearchParams\b(?!\s*Promise)/.test(destructPart) && !/searchParamsPromise/.test(destructPart)) {
        destructPart = destructPart.replace(/\bsearchParams\b(?!\s*:)/, "searchParams: searchParamsPromise");
        handled = true;
      }

      if (typePart && !/\bsearchParams\s*:\s*Promise</.test(typePart)) {
        typePart = typePart.replace(/\bsearchParams(\?)?\s*:\s*(\{[^{}]*\})/, "searchParams$1: Promise<$2>");
      }

      if (handled) {
        inject.push("const searchParams = await searchParamsPromise;");
        if (inner) inject.push(`const { ${inner} } = searchParams;`);
      }
    }

    if (inject.length === 0) continue;

    const newParamList = topColon !== -1 ? `${destructPart}:${typePart}` : destructPart;
    const replacementHead = `export ${info.isDefault ? "default " : ""}${info.isAsync ? "async " : "async "}function ${info.name}(`;
    const newHeader = replacementHead + newParamList + ") ";

    const injectCode = "\n  " + inject.join("\n  ") + "\n";

    s = s.slice(0, info.index) + newHeader + s.slice(closeParen + 1, bracePos + 1) + injectCode + s.slice(bracePos + 1);
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    changedFiles++;
    console.log("✅ تم تحديث:", file);
  }
}

console.log(`\n🎉 إجمالي الملفات المعدلة: ${changedFiles}`);
