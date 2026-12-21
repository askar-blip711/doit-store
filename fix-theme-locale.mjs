import fs from 'fs';
import path from 'path';

// 1) تحديث ThemeToggle.tsx ليكون مصدر الحقيقة هو localStorage + مراقبة DOM
fs.mkdirSync('src/components', { recursive: true });
fs.writeFileSync('src/components/ThemeToggle.tsx', `"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

function getSavedTheme(): "dark" | "light" {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const initial = prefersDark ? "dark" : "light";
    localStorage.setItem("theme", initial);
    return initial;
  } catch {
    return "light";
  }
}

function applyTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
    root.style.colorScheme = "dark";
  } else {
    root.classList.remove("dark");
    root.style.colorScheme = "light";
  }
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const theme = getSavedTheme();
    applyTheme(theme);
    setDark(theme === "dark");

    const sync = () => {
      const current = getSavedTheme();
      applyTheme(current);
      setDark(current === "dark");
    };

    // يعيد تطبيق الثيم فوراً إذا حاول Next.js/React إزالة كلاس dark عند تغيير اللغة أو التنقل
    const observer = new MutationObserver(() => {
      const current = getSavedTheme();
      const hasDark = document.documentElement.classList.contains("dark");
      if (current === "dark" && !hasDark) {
        applyTheme("dark");
      } else if (current === "light" && hasDark) {
        applyTheme("light");
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  const toggle = () => {
    const next: "dark" | "light" = dark ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch {}
    applyTheme(next);
    setDark(next === "dark");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title={dark ? "الوضع الفاتح" : "الوضع الداكن"}
      aria-label="تبديل الوضع الداكن والفاتح"
      className={
        "flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-navy shadow-sm transition hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 " +
        className
      }
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
`);
console.log('✅ تم تحديث ThemeToggle.tsx');

// 2) توحيد السكربت في layout.tsx وإضافة suppressHydrationWarning
const layouts = ['src/app/[locale]/layout.tsx', 'src/app/layout.tsx'].filter(p => fs.existsSync(p));
const themeScript = `try{var s=localStorage.getItem('theme');var t=(s==='dark'||s==='light')?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');if(!s)localStorage.setItem('theme',t);if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}`;

for (const lp of layouts) {
  let s = fs.readFileSync(lp, 'utf8');

  // إزالة السكربت القديم إن وجد
  s = s.replace(/<script[^>]*DOIT_THEME_SCRIPT[^>]*>[\s\S]*?<\/script>/g, '');
  s = s.replace(/<script[^>]*data-doit="DOIT_THEME_SCRIPT"[^>]*\/>/g, '');

  // إضافة suppressHydrationWarning لـ html
  s = s.replace(/<html(?![^>]*suppressHydrationWarning)([^>]*)>/, '<html$1 suppressHydrationWarning>');

  // إدخال السكربت في head أو بداية body
  const scriptTag = `<script data-doit="DOIT_THEME_SCRIPT" dangerouslySetInnerHTML={{ __html: \`${themeScript}\` }} />`;
  if (/<head[^>]*>/.test(s)) {
    s = s.replace(/<head([^>]*)>/, `<head$1>\n        ${scriptTag}`);
  } else if (/<body[^>]*>/.test(s)) {
    s = s.replace(/<body([^>]*)>/, `<body$1>\n        ${scriptTag}`);
  }

  fs.writeFileSync(lp, s);
  console.log('✅ تم تحديث ' + lp);
}

// 3) إصلاح زر تغيير اللغة في Header.tsx ليستخدم locale prop الصحيح من next-intl
const hp = 'src/components/Header.tsx';
if (fs.existsSync(hp)) {
  let s = fs.readFileSync(hp, 'utf8');
  const oldLinkRe = /<Link[\s\S]*?href=\{pathname\.startsWith\("\/en"\)[\s\S]*?<\/Link>/;
  const newLink = `<Link
            href={pathname}
            locale={locale === "ar" ? "en" : "ar"}
            className="flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-2 text-xs font-bold text-navy dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <Globe size={14} />
            {locale === "ar" ? "EN" : "عربي"}
          </Link>`;

  if (oldLinkRe.test(s)) {
    s = s.replace(oldLinkRe, newLink);
    fs.writeFileSync(hp, s);
    console.log('✅ تم إصلاح زر تغيير اللغة في Header.tsx');
  } else if (s.includes('pathname.startsWith("/en")')) {
    s = s.replace(/href=\{[^}]*pathname\.startsWith[^}]*\}/, 'href={pathname}\n            locale={locale === "ar" ? "en" : "ar"}');
    fs.writeFileSync(hp, s);
    console.log('✅ تم تعديل رابط اللغة في Header.tsx');
  } else {
    console.log('ℹ️ رابط اللغة في Header.tsx لا يحتاج تعديل أو بصيغة مختلفة');
  }
}
