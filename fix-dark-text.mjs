import fs from 'fs';
import path from 'path';

// 1) إصلاح ألوان نصوص الشعار في Header.tsx
const hp = 'src/components/Header.tsx';
if (fs.existsSync(hp)) {
  let s = fs.readFileSync(hp, 'utf8');
  s = s.replace(/text-navy\/70/g, 'text-slate-600 dark:text-slate-300');
  s = s.replace(/text-navy\/60/g, 'text-slate-500 dark:text-slate-400');
  s = s.replace(/text-navy\/80/g, 'text-slate-600 dark:text-slate-200');
  fs.writeFileSync(hp, s);
  console.log('✅ تم إصلاح ألوان نصوص الشعار في Header.tsx');
}

// 2) إضافة قواعد CSS احتياطية لكل النصوص الكحلية في الوضع الداكن
const cssFiles = [];
function findCss(dir) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory() && !['node_modules', '.next'].includes(f.name)) findCss(p);
    else if (f.isFile() && f.name === 'globals.css') cssFiles.push(p);
  }
}
findCss('src');
const cssPath = cssFiles[0] || 'src/app/globals.css';
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';

if (!css.includes('DOIT_DARK_TEXT_FIX')) {
  css += `
/*

cd /Users/hamad/Downloads/doit
cat << 'EOF' > fix-dark-text.mjs
import fs from 'fs';
import path from 'path';

// 1) إصلاح ألوان نصوص الشعار في Header.tsx
const hp = 'src/components/Header.tsx';
if (fs.existsSync(hp)) {
  let s = fs.readFileSync(hp, 'utf8');
  s = s.replace(/text-navy\/70/g, 'text-slate-600 dark:text-slate-300');
  s = s.replace(/text-navy\/60/g, 'text-slate-500 dark:text-slate-400');
  s = s.replace(/text-navy\/80/g, 'text-slate-600 dark:text-slate-200');
  fs.writeFileSync(hp, s);
  console.log('✅ تم إصلاح ألوان نصوص الشعار في Header.tsx');
}

// 2) إضافة قواعد CSS احتياطية لكل النصوص الكحلية في الوضع الداكن
const cssFiles = [];
function findCss(dir) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory() && !['node_modules', '.next'].includes(f.name)) findCss(p);
    else if (f.isFile() && f.name === 'globals.css') cssFiles.push(p);
  }
}
findCss('src');
const cssPath = cssFiles[0] || 'src/app/globals.css';
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';

if (!css.includes('DOIT_DARK_TEXT_FIX')) {
  css += `
/* DOIT_DARK_TEXT_FIX */
html.dark [class*="text-navy/"] { color: #cbd5e1 !important; }
html.dark .text-navy\/50, html.dark .text-navy\/60, html.dark .text-navy\/70, html.dark .text-navy\/80, html.dark .text-navy\/90 { color: #cbd5e1 !important; }
html.dark header span, html.dark header p { color: inherit; }
html.dark header .text-gold { color: #d4af37 !important; }
/* DOIT_DARK_TEXT_FIX_END */
`;
  fs.writeFileSync(cssPath, css);
  console.log('✅ تمت إضافة قواعد إظهار النصوص في الوضع الداكن داخل ' + cssPath);
}
