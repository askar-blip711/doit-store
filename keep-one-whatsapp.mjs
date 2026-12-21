import fs from 'fs';

// 1) إزالة أيقونة واتساب المكررة من Footer.tsx
const footerPath = 'src/components/Footer.tsx';
if (fs.existsSync(footerPath)) {
  let s = fs.readFileSync(footerPath, 'utf8');
  const before = s;

  // حذف روابط wa.me داخل الفوتر
  s = s.replace(/<a[^>]*href=\{?["'`][^"'`]*wa\.me[\s\S]*?<\/a>/gi, '');
  s = s.replace(/<a[^>]*href=\{?["'`][^"'`]*whatsapp[\s\S]*?<\/a>/gi, '');

  // حذف أي زر أيقونة واتساب/MessageCircle داخل الفوتر
  s = s.replace(/\{?[\w.]*whatsapp[\w.]*\s*&&[\s\S]*?\)\}/gi, '');
  s = s.replace(/<MessageCircle[\s\S]*?\/>/g, '');

  if (s !== before) {
    fs.writeFileSync(footerPath, s);
    console.log('✅ تم حذف أيقونة الواتساب المكررة من Footer.tsx');
  } else {
    console.log('ℹ️ لم أجد رابط واتساب داخل Footer.tsx (أو بصيغة مختلفة)');
  }
}

// 2) التأكد من عدم تكرار <WhatsAppButton /> في الـ layouts
const layouts = ['src/app/[locale]/layout.tsx', 'src/app/layout.tsx'].filter(p => fs.existsSync(p));
let foundIn = [];
for (const lp of layouts) {
  let s = fs.readFileSync(lp, 'utf8');
  const count = (s.match(/<WhatsAppButton\s*\/>/g) || []).length;
  if (count > 0) foundIn.push({ lp, count });
}

if (foundIn.length > 1) {
  // نُبقيها في [locale]/layout فقط ونحذفها من layout الجذر
  for (const item of foundIn) {
    if (item.lp === 'src/app/layout.tsx') {
      let s = fs.readFileSync(item.lp, 'utf8');
      s = s.replace(/<WhatsAppButton\s*\/>/g, '');
      fs.writeFileSync(item.lp, s);
      console.log('✅ تم حذف التكرار من src/app/layout.tsx');
    }
  }
} else if (foundIn.length === 1) {
  console.log('✅ زر الواتساب العائم موجود مرة واحدة في:', foundIn[0].lp);
} else {
  console.log('⚠️ زر الواتساب العائم غير مضاف في الـ layout');
}

// 3) إعادة كتابة WhatsAppButton.tsx بنسخة واحدة نظيفة ورقمك الصحيح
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
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl"
    >
      <MessageCircle size={28} />
    </a>
  );
}
`);
console.log('✅ تم ضبط WhatsAppButton.tsx على الرقم 967776381893');

// 4) التأكد من إضافته في [locale]/layout.tsx إذا لم يكن موجوداً
const localeLayout = 'src/app/[locale]/layout.tsx';
if (fs.existsSync(localeLayout)) {
  let s = fs.readFileSync(localeLayout, 'utf8');
  if (!s.includes('WhatsAppButton')) {
    s = 'import WhatsAppButton from "@/components/WhatsAppButton";\n' + s;
    if (s.includes('</body>')) s = s.replace('</body>', '  <WhatsAppButton />\n      </body>');
    else if (/<body[^>]*>/.test(s)) s = s.replace(/<body([^>]*)>/, '<body$1>\n        <WhatsAppButton />');
    fs.writeFileSync(localeLayout, s);
    console.log('✅ تم إضافة زر واتساب واحد إلى src/app/[locale]/layout.tsx');
  }
}
