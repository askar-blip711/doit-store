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

const files = walk("src");
let changed = 0;

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");
  const orig = s;

  // 1) إصلاح تعريف Props / Params إن كان params بدون Promise
  s = s.replace(
    /\bparams(\?)?\s*:\s*(?!Promise<)(\{[^{}]*\})/g,
    "params$1: Promise<$2>"
  );
  s = s.replace(
    /\bsearchParams(\?)?\s*:\s*(?!Promise<)(Record<[^>]+>|\{[^{}]*\})/g,
    "searchParams$1: Promise<$2>"
  );

  // 2) إضافة const params = await paramsPromise; أو searchParams داخل الدوال
  const fnRe = /export\s+(default\s+)?async\s+function\s+(\w+)\s*\(/g;
  const matches = [];
  let m;
  while ((m = fnRe.exec(s)) !== null) {
    matches.push({ index: m.index, openParen: m.index + m[0].length - 1 });
  }

  for (let i = matches.length - 1; i >= 0; i--) {
    const info = matches[i];
    const closeParen = findMatching(s, info.openParen, "(", ")");
    if (closeParen === -1) continue;

    const paramList = s.slice(info.openParen + 1, closeParen);
    if (!/\bparamsPromise\b|\bsearchParamsPromise\b/.test(paramList)) continue;

    let brace = closeParen + 1;
    while (brace < s.length && s[brace] !== "{") brace++;
    if (brace >= s.length) continue;

    const bodyEnd = findMatching(s, brace, "{", "}");
    const body = bodyEnd !== -1 ? s.slice(brace + 1, bodyEnd) : s.slice(brace + 1);

    let inject = "";
    const hasParamsDecl = /\b(const|let|var)\s+params\b/.test(body) || /\{[\s\S]*?\}\s*=\s*await\s+paramsPromise/.test(body);
    const hasSpDecl = /\b(const|let|var)\s+searchParams\b/.test(body) || /\{[\s\S]*?\}\s*=\s*await\s+searchParamsPromise/.test(body);

    if (/\bparamsPromise\b/.test(paramList) && !hasParamsDecl && /\bparams\./.test(body)) {
      inject += "\n  const params = await paramsPromise;";
    }
    if (/\bsearchParamsPromise\b/.test(paramList) && !hasSpDecl && /\bsearchParams\./.test(body)) {
      inject += "\n  const searchParams = await searchParamsPromise;";
    }

    if (inject) {
      s = s.slice(0, brace + 1) + inject + s.slice(brace + 1);
    }
  }

  if (s !== orig) {
    fs.writeFileSync(file, s);
    changed++;
    console.log("✅ تم إصلاح:", file);
  }
}

console.log(`\n🎉 تم تعديل ${changed} ملف`);
