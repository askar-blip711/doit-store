import fs from 'fs';

const headerPath = 'src/components/Header.tsx';
let s = fs.readFileSync(headerPath, 'utf8');

// 1) إزالة أي زر مخفي أو مكرر سابق
s = s.replace(/<div className="hidden">\s*<ThemeToggle[^>]*\/>\s*<\/div>/g, '');
s = s.replace(/<ThemeToggle[^>]*\/>\s*/g, '');

// 2) التأكد من الاستيراد
if (!s.includes('ThemeToggle')) {
  if (/^["']use client["'];?/m.test(s)) {
    s = s.replace(/^(["']use client["'];?)/m, '$1\nimport ThemeToggle from "@/components/ThemeToggle";');
  } else {
    s = 'import ThemeToggle from "@/components/ThemeToggle";\n' + s;
  }
}

// 3) إدخال الزر قبل رابط السلة أو قبل أيقونة المستخدم/اللغة أو داخل شريط الأيقونات
let inserted = false;

// محاولة أ: قبل أي عنصر فيه shopping cart / السلة / /cart
const cartPatterns = [
  /(<Link[^>]*(?:href=\{?["'`][^"'`]*\/cart|\/cart)[^>]*>)/,
  /(<button[^>]*(?:aria-label=["'][^"']*cart|السلة|السلة)[^>]*>)/,
  /(<a[^>]*(?:href=\{?["'`][^"'`]*\/cart)[^>]*>)/,
  /(<ShoppingCart[^>]*\/>)/,
  /(<ShoppingBag[^>]*\/>)/,
];

for (const pat of cartPatterns) {
  if (pat.test(s)) {
    s = s.replace(pat, '<ThemeToggle className="mx-1" />\n$1');
    inserted = true;
    break;
  }
}

// محاولة ب: قبل أي زر تبديل اللغة أو العملة أو أيقونة المستخدم
if (!inserted) {
  const fallbackPatterns = [
    /(<button[^>]*>[^<]*(?:EN|عربي|USD|\$)[^<]*<\/button>)/,
    /(<Link[^>]*(?:\/login|\/account|\/profile)[^>]*>)/,
    /(<div[^>]*className=["'][^"']*flex[^"']*items-center[^"']*gap[^"']*["'][^>]*>)/,
  ];
  for (const pat of fallbackPatterns) {
    if (pat.test(s)) {
      s = s.replace(pat, '$1\n<ThemeToggle className="mx-1" />');
      inserted = true;
      break;
    }
  }
}

// محاولة ج: بعد شعار Doit أو داخل الهيدر مباشرة
if (!inserted) {
  s = s.replace(/(<header[^>]*>)/, '$1\n<div className="flex justify-end px-4 py-1"><ThemeToggle /></div>');
  inserted = true;
}

fs.writeFileSync(headerPath, s);
console.log('✅ تم إظهار زر الوضع الداكن/الفاتح في الهيدر');

// التأكد من وجود التنسيقات وإعداد tailwind
const tw = ['tailwind.config.ts','tailwind.config.js'].find(p => fs.existsSync(p));
if (tw) {
  let t = fs.readFileSync(tw, 'utf8');
  if (!/darkMode\s*:/.test(t)) {
    t = t.replace(/(const\s+config(?::\s*Config)?\s*=\s*\{|module\.exports\s*=\s*\{)/, '$1\n  darkMode: "class",');
    fs.writeFileSync(tw, t);
    console.log('✅ تم تفعيل darkMode في ' + tw);
  } else {
    console.log('ℹ️ darkMode موجود مسبقاً في ' + tw);
  }
}
