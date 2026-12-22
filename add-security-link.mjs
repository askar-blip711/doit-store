import fs from 'fs';
const p = 'src/app/[locale]/admin/layout.tsx';
let s = fs.readFileSync(p, 'utf8');

if (!s.includes('/admin/security')) {
  // Ensure KeyRound icon imported
  if (!s.includes('KeyRound')) {
    s = s.replace(/(import\s*\{[^}]*)\}\s*from\s*["']lucide-react["'];/, '$1, KeyRound } from "lucide-react";');
  }
  // Get locale availability in component to label safely
  // Insert after services link
  const servicesLinkRe = /(\{\s*href:\s*["']\/admin\/services["'][^}]*\}\s*,?)/;
  const newItem = (localeExpr) => `$1\n      { href: "/admin/security", label: ${localeExpr === 'ar' ? '"الأمان وكلمة المرور"' : '(locale === "ar" ? "الأمان وكلمة المرور" : "Security & Password")'}, icon: KeyRound },`;

  if (/params:\s*\{\s*locale\s*\}/.test(s) || /\blocale\b/.test(s)) {
    s = s.replace(servicesLinkRe, newItem('loc'));
  } else {
    s = s.replace(servicesLinkRe, `$1\n      { href: "/admin/security", label: "Security & Password", icon: KeyRound },`);
  }
  fs.writeFileSync(p, s);
  console.log('✅ تم إضافة رابط «الأمان وكلمة المرور» إلى القائمة الجانبية');
} else {
  console.log('ℹ️ رابط الأمان موجود مسبقاً');
}
