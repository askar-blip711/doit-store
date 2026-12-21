import fs from 'fs';

const p = 'src/components/Header.tsx';
let s = fs.readFileSync(p, 'utf8');

// 1) إزالة أي ThemeToggle قديم من أي مكان في الملف
s = s.replace(/<ThemeToggle[^>]*\/>\s*/g, '');

// 2) التأكد من وجود الاستيراد مرة واحدة فقط
if (!s.includes('@/components/ThemeToggle')) {
  if (/^["']use client["'];?/m.test(s)) {
    s = s.replace(/^(["']use client["'];?)/m, '$1\nimport ThemeToggle from "@/components/ThemeToggle";');
  } else {
    s = 'import ThemeToggle from "@/components/ThemeToggle";\n' + s;
  }
}

// 3) إدخال الزر داخل حاوية الأيقونات الآمنة
const target = /<div className="ms-auto flex items-center gap-2 md:ms-0">/;
if (target.test(s)) {
  s = s.replace(target, '<div className="ms-auto flex items-center gap-2 md:ms-0">\n            <ThemeToggle className="mx-1" />');
  console.log('✅ تم وضع زر الثيم في شريط الأيقونات بنجاح');
} else {
  console.log('⚠️ لم أجد حاوية الأيقونات، تم وضع الزر قبل إغلاق الهيدر');
  s = s.replace(/<\/header>/, '  <div className="flex justify-end px-4 pb-2"><ThemeToggle /></div>\n    </header>');
}

fs.writeFileSync(p, s);
console.log('✅ تم إصلاح Header.tsx بالكامل');
