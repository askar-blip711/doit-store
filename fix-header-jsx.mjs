import fs from 'fs';

const headerPath = 'src/components/Header.tsx';
let s = fs.readFileSync(headerPath, 'utf8');

// 1) إزالة أي إدخال خاطئ لزر الثيم قبل <header> مباشرة بعد return (
s = s.replace(
  /return\s*\(\s*(?:<div[^>]*>\s*<ThemeToggle[^>]*\/>\s*<\/div>|<ThemeToggle[^>]*\/>)\s*(<header)/,
  'return (\n    $1'
);

// 2) إزالة أي عنصر ThemeToggle سابق من داخل الهيدر لمنع التكرار
s = s.replace(/<ThemeToggle[^>]*\/>\s*/g, '');

// 3) التأكد من وجود الاستيراد
if (!s.includes('@/components/ThemeToggle')) {
  if (/^["']use client["'];?/m.test(s)) {
    s = s.replace(/^(["']use client["'];?)/m, '$1\nimport ThemeToggle from "@/components/ThemeToggle";');
  } else {
    s = 'import ThemeToggle from "@/components/ThemeToggle";\n' + s;
  }
}

// 4) إدخال زر الثيم داخل الهيدر قبل أيقونة السلة أو المستخدم أو اللغة
const insertPatterns = [
  /(<ShoppingBag\b[^>]*\/?>)/,
  /(<User\b[^>]*\/?>)/,
  /(<Globe\b[^>]*\/?>)/,
  /(<button[^>]*aria-label=["'][^"']*(?:cart|السلة)[^"']*["'][^>]*>)/,
  /(<Link[^>]*href=\{?["'`][^"'`]*\/cart[^>]*>)/,
];

let done = false;
for (const pat of insertPatterns) {
  if (pat.test(s)) {
    s = s.replace(pat, '<ThemeToggle className="mx-1" />\n            $1');
    done = true;
    break;
  }
}

// 5) احتياطي: ضعه قبل إغلاق الهيدر
if (!done) {
  s = s.replace(/<\/header>/, '  <div className="flex justify-end px-4 pb-2"><ThemeToggle /></div>\n    </header>');
}

fs.writeFileSync(headerPath, s);
console.log('✅ تم إصلاح Header.tsx وإدخال زر الثيم داخل الهيدر');
