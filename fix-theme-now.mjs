import fs from 'fs';
import path from 'path';

// 1) tailwind darkMode
const tw = ['tailwind.config.ts', 'tailwind.config.js'].find((p) => fs.existsSync(p));
if (tw) {
  let s = fs.readFileSync(tw, 'utf8');
  if (!/darkMode\s*:/.test(s)) {
    s = s.replace(/(const\s+config(?::\s*Config)?\s*=\s*\{|module\.exports\s*=\s*\{)/, '$1\n  darkMode: "class",');
    fs.writeFileSync(tw, s);
    console.log('✅ darkMode enabled in ' + tw);
  }
}

// 2) globals.css
const cssCandidates = [];
function findCss(dir) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory() && !['node_modules', '.next'].includes(f.name)) findCss(p);
    else if (f.isFile() && f.name === 'globals.css') cssCandidates.push(p);
  }
}
findCss('src');
const cssPath = cssCandidates[0] || 'src/app/globals.css';
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
if (!css.includes('DOIT_DARK_MODE_START')) {
  css += `
/* DOIT_DARK_MODE_START */
html.dark body { background-color: #0b1220 !important; color: #f1f5f9 !important; }
html.dark .card, html.dark .bg-white { background-color: #131c31 !important; color: #f1f5f9 !important; border-color: #24324d !important; }
html.dark .bg-silver { background-color: #0f172a !important; }
html.dark .text-navy { color: #f8fafc !important; }
html.dark .text-gray-500, html.dark .text-slate-500, html.dark .text-gray-600, html.dark .text-slate-600 { color: #94a3b8 !important; }
html.dark .input, html.dark input, html.dark textarea, html.dark select { background-color: #0f172a !important; color: #f8fafc !important; border-color: #334155 !important; }
html.dark header, html.dark footer { background-color: #0f172a !important; color: #f1f5f9 !important; }
/* DOIT_DARK_MODE_END */
`;
  fs.mkdirSync(path.dirname(cssPath), { recursive: true });
  fs.writeFileSync(cssPath, css);
  console.log('✅ dark styles added to ' + cssPath);
}

// 3) Header placement
const headerPath = 'src/components/Header.tsx';
if (fs.existsSync(headerPath)) {
  let s = fs.readFileSync(headerPath, 'utf8');
  // remove hidden or existing ThemeToggle tags in JSX
  s = s.replace(/<div className="hidden">\s*<ThemeToggle[^>]*\/>\s*<\/div>/g, '');
  s = s.replace(/<ThemeToggle[^>]*\/>\s*/g, '');
  // ensure import
  if (!s.includes('@/components/ThemeToggle')) {
    s = s.replace(/^(["']use client["'];?)/m, '$1\nimport ThemeToggle from "@/components/ThemeToggle";');
  }
  // insert before first lucide icon in JSX after return(
  const returnIdx = s.indexOf('return (');
  if (returnIdx !== -1) {
    const afterReturn = s.slice(returnIdx);
    const iconMatch = afterReturn.match(/<(ShoppingBag|User|Globe|Menu)\b/);
    if (iconMatch && iconMatch.index !== undefined) {
      const absIdx = returnIdx + iconMatch.index;
      s = s.slice(0, absIdx) + '<ThemeToggle className="mx-1" />\n' + s.slice(absIdx);
      console.log('✅ ThemeToggle inserted before header icon');
    } else {
      s = s.slice(0, returnIdx + 8) + '\n<div className="flex items-center"><ThemeToggle /></div>' + s.slice(returnIdx + 8);
      console.log('✅ ThemeToggle inserted at top of header');
    }
  }
  fs.writeFileSync(headerPath, s);
}
