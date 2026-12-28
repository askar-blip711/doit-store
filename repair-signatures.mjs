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

function replacePromiseInDestruct(part, name, promiseVar) {
  let result = part;
  let idx = 0;
  while (true) {
    const re = new RegExp(`\\b${name}\\s*:\\s*Promise\\s*<`, "g");
    re.lastIndex = idx;
    const m = re.exec(result);
    if (!m) break;
    const start = m.index;
    const angleStart = m.index + m[0].length - 1;
    let depth = 0, end = -1;
    for (let i = angleStart; i < result.length; i++) {
      if (result[i] === "<") depth++;
      else if (result[i] === ">") {
        depth--;
        if (depth === 0) { end = i; break; }
      }
    }
    if (end === -1) break;
    result = result.slice(0, start) + `${name}: ${promiseVar}` + result.slice(end + 1);
    idx = start + `${name}: ${promiseVar}`.length;
  }
  // معالجة paramsPromise as any
  result = result.replace(new RegExp(`\\b${name}\\s*:\\s*${promiseVar}\\s+as\\s+any\\b`, "g"), `${name}: ${promiseVar}`);
  // معالجة params بدون نقطتين داخل التفكيك
  if (new RegExp(`\\b${name}\\b(?!\\s*:)`).test(result) && !new RegExp(`\\b${name}\\s*:\\s*${promiseVar}`).test(result)) {
    result = result.replace(new RegExp(`\\b${name}\\b(?!\\s*:)`), `${name}: ${promiseVar}`);
  }
  return result;
}

function normalizeTypePart(typePart) {
  let tp = typePart;
  for (const [name, promiseVar] of [["params", "paramsPromise"], ["searchParams", "searchParamsPromise"]]) {
    // params: paramsPromise -> Promise<any>
    tp = tp.replace(new RegExp(`\\b${name}\\s*:\\s*${promiseVar}\\b`, "g"), `${name}: Promise<any>`);
    // params: { ... } -> params: Promise<{ ... }>
    let idx = 0;
    while (true) {
      const re = new RegExp(`\\b${name}\\s*:\\s*\\{`, "g");
      re.lastIndex = idx;
      const m = re.exec(tp);
      if (!m) break;
      // إذا كان قبل { كلمة Promise فنتجاهل (موجود أصلاً)
      const before = tp.slice(Math.max(0, m.index - 12), m.index);
      if (/Promise\s*<\s*$/.test(before)) { idx = m.index + 1; continue; }
      const braceStart = m.index + m[0].length - 1;
      let depth = 0, end = -1;
      for (let i = braceStart; i < tp.length; i++) {
        if (tp[i] === "{") depth++;
        else if (tp[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
      }
      if (end === -1) break;
      tp = tp.slice(0, m.index) + `${name}: Promise<` + tp.slice(braceStart, end + 1) + ">" + tp.slice(end + 1);
      idx = m.index + 20;
    }
  }
  return tp;
}

const files = walk("src");
let changed = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  const re = /export\s+(default\s+)?(async\s+)?function\s+(\w+)\s*\(/g;
  const matches = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    matches.push({ index: m.index, openParen: m.index + m[0].length - 1 });
  }

  for (let i = matches.length - 1; i >= 0; i--) {
    const info = matches[i];
    const closeParen = findMatching(s, info.openParen, "(", ")");
    if (closeParen === -1) continue;
    let paramList = s.slice(info.openParen + 1, closeParen);
    if (!/\bparams\b|\bsearchParams\b/.test(paramList)) continue;

    // إيجاد أول ':' على المستوى الأعلى (خارج الأقواس)
    let topColon = -1, depth = 0, quote = null;
    for (let j = 0; j < paramList.length; j++) {
      const c = paramList[j];
      if (quote) {
        if (c === "\\") j++;
        else if (c === quote) quote = null;
      } else {
        if (c === '"' || c === "'" || c === "`") quote = c;
        else if (c === "{" || c === "(" || c === "[") depth++;
        else if (c === "}" || c === ")" || c === "]") depth--;
        else if (c === ":" && depth === 0) { topColon = j; break; }
      }
    }

    let destructPart = topColon !== -1 ? paramList.slice(0, topColon) : paramList;
    let typePart = topColon !== -1 ? paramList.slice(topColon + 1) : "";

    if (/\bparams\b/.test(destructPart)) destructPart = replacePromiseInDestruct(destructPart, "params", "paramsPromise");
    if (/\bsearchParams\b/.test(destructPart)) destructPart = replacePromiseInDestruct(destructPart, "searchParams", "searchParamsPromise");
    if (typePart) typePart = normalizeTypePart(typePart);

    const newParamList = topColon !== -1 ? `${destructPart}:${typePart}` : destructPart;
    s = s.slice(0, info.openParen + 1) + newParamList + s.slice(closeParen);
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    changed++;
    console.log("✅ تم إصلاح التوقيع في:", file);
  }
}

console.log(`\n🎉 إجمالي الملفات المعدلة: ${changed}`);
