import fs from 'fs';
import path from 'path';

function walk(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !['node_modules', '.next'].includes(e.name)) out = out.concat(walk(p));
    else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

function findTagEnd(s, start) {
  let i = start, quote = null, depth = 0;
  while (i < s.length) {
    const c = s[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else {
      if (c === '"' || c === "'" || c === '`') quote = c;
      else if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function findClosingTag(s, from, tagName) {
  const openRe = new RegExp(`<${tagName}(?=[\\s/>])`, 'g');
  const closeRe = new RegExp(`</${tagName}>`, 'g');
  let depth = 1;
  let i = from;
  while (i < s.length) {
    openRe.lastIndex = i;
    closeRe.lastIndex = i;
    const om = openRe.exec(s);
    const cm = closeRe.exec(s);
    if (!om && !cm) return -1;
    if (cm && (!om || cm.index < om.index)) {
      depth--;
      if (depth === 0) return cm.index + cm[0].length;
      i = cm.index + cm[0].length;
    } else {
      const end = findTagEnd(s, om.index);
      if (end === -1) return -1;
      if (s[end - 1] !== '/') depth++;
      i = end + 1;
    }
  }
  return -1;
}

function isExprContext(s, start) {
  let i = start - 1;
  while (i >= 0 && /\s/.test(s[i])) i--;
  if (i < 0) return false;
  const ch = s[i];
  if (ch === '>') {
    let j = i - 1;
    while (j >= 0 && /\s/.test(s[j])) j--;
    if (s[j] === '=') return true; // =>
    return false;
  }
  if ('(?:&|,='.includes(ch)) return true;
  const prev = s.slice(Math.max(0, i - 10), i + 1);
  if (/return\s*$/.test(prev)) return true;
  return false;
}

function removeTagsByCondition(content, tagNames, predicate) {
  let s = content;
  let removed = 0;
  for (const tagName of tagNames) {
    let searchFrom = 0;
    while (true) {
      const re = new RegExp(`<${tagName}(?=[\\s/>])`, 'g');
      re.lastIndex = searchFrom;
      const m = re.exec(s);
      if (!m) break;
      const start = m.index;
      const openEnd = findTagEnd(s, start);
      if (openEnd === -1) { searchFrom = start + 1; continue; }
      let blockEnd;
      if (s[openEnd - 1] === '/') {
        blockEnd = openEnd + 1;
      } else {
        blockEnd = findClosingTag(s, openEnd + 1, tagName);
        if (blockEnd === -1) { searchFrom = openEnd + 1; continue; }
      }
      const block = s.slice(start, blockEnd);
      if (predicate(block, m[0])) {
        const replacement = isExprContext(s, start) ? 'null' : '{null}';
        s = s.slice(0, start) + replacement + s.slice(blockEnd);
        removed++;
        searchFrom = start + replacement.length;
      } else {
        searchFrom = openEnd + 1;
      }
    }
  }
  return { content: s, removed };
}

const files = walk('src');
console.log('🔍 فحص ملفات الواتساب:');
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/25D366|wa\.me|whatsapp/i.test(txt)) {
    console.log('  -', f);
  }
}

// 1) جعل أي ملف مخصص للواتساب غير WhatsAppButton.tsx يرجع null
for (const f of files) {
  const base = path.basename(f);
  if (/whatsapp/i.test(base) && base !== 'WhatsAppButton.tsx') {
    fs.writeFileSync(f, `export default function HiddenWhatsApp() {\n  return null;\n}\n`);
    console.log('🧹 تم تعطيل ملف واتساب مكرر:', f);
  }
}

// 2) حذف أي وسوم واتساب من كل الملفات إلا زرنا والـ CheckoutForm
const skip = new Set([
  'src/components/WhatsAppButton.tsx',
  'src/components/CheckoutForm.tsx',
  'src/lib/payments.ts',
]);

for (const f of files) {
  if (skip.has(f)) continue;
  let txt = fs.readFileSync(f, 'utf8');
  const before = txt;

  // حذف روابط <a> و <Link> التي تحتوي واتساب
  let r1 = removeTagsByCondition(txt, ['a', 'Link'], (block) => /25D366|wa\.me|whatsapp/i.test(block));
  txt = r1.content;

  // حذف حاويات <div> العائمة الخاصة بواتساب
  let r2 = removeTagsByCondition(txt, ['div'], (block, openTag) => {
    const isFloat = /fixed|absolute|bottom-|left-|right-|end-|start-/.test(openTag);
    const isWa = /25D366|wa\.me|whatsapp/i.test(block) || (/MessageCircle/i.test(block) && /25D366|whatsapp/i.test(openTag + block));
    return isFloat && isWa;
  });
  txt = r2.content;

  if (txt !== before) {
    fs.writeFileSync(f, txt);
    console.log('🧹 تم تنظيف أيقونة واتساب مكررة من:', f, '| محذوف:', r1.removed + r2.removed);
  }
}

// 3) إزالة <WhatsAppButton /> من src/app/layout.tsx إذا كان مكرراً في [locale]/layout.tsx
const localeLayout = 'src/app/[locale]/layout.tsx';
const rootLayout = 'src/app/layout.tsx';
if (fs.existsSync(localeLayout) && fs.existsSync(rootLayout)) {
  let loc = fs.readFileSync(localeLayout, 'utf8');
  let root = fs.readFileSync(rootLayout, 'utf8');
  if (loc.includes('WhatsAppButton') && root.includes('WhatsAppButton')) {
    root = root.replace(/import\s+WhatsAppButton\s+from\s+["'][^"']+["'];?\s*\n?/g, '');
    root = root.replace(/<WhatsAppButton\s*\/>/g, '');
    fs.writeFileSync(rootLayout, root);
    console.log('🧹 تم إزالة زر الواتساب المكرر من src/app/layout.tsx');
  }
}

// 4) إعادة كتابة WhatsAppButton.tsx بأيقونة واحدة أنيقة
fs.mkdirSync('src/components', { recursive: true });
fs.writeFileSync('src/components/WhatsAppButton.tsx', `"use client";
import { MessageCircle } from "lucide-react";

const PHONE = "967776381893";
const MSG = encodeURIComponent("مرحباً، أريد الاستفسار عن منتج من متجر Doit");

export default function WhatsAppButton() {
  return (
    <a
      href={\`https://wa.me/\${PHONE}?text=\${MSG}\`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      title="تواصل معنا عبر واتساب"
      className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl"
    >
      <MessageCircle size={28} />
    </a>
  );
}
`);
console.log('✅ تم ضبط WhatsAppButton.tsx (أيقونة واحدة على الرقم 967776381893)');

// 5) التأكد من وجود <WhatsAppButton /> في [locale]/layout.tsx مرة واحدة فقط
if (fs.existsSync(localeLayout)) {
  let loc = fs.readFileSync(localeLayout, 'utf8');
  if (!loc.includes('@/components/WhatsAppButton')) {
    loc = 'import WhatsAppButton from "@/components/WhatsAppButton";\n' + loc;
  }
  // إزالة أي تكرار
  const matches = loc.match(/<WhatsAppButton\s*\/>/g) || [];
  if (matches.length === 0) {
    if (loc.includes('</body>')) loc = loc.replace('</body>', '  <WhatsAppButton />\n      </body>');
    else if (/<body[^>]*>/.test(loc)) loc = loc.replace(/<body([^>]*)>/, '<body$1>\n        <WhatsAppButton />');
  } else if (matches.length > 1) {
    let first = true;
    loc = loc.replace(/<WhatsAppButton\s*\/>/g, (m) => {
      if (first) { first = false; return m; }
      return '';
    });
  }
  fs.writeFileSync(localeLayout, loc);
  console.log('✅ تم التأكد من وجود زر واتساب واحد في src/app/[locale]/layout.tsx');
}
