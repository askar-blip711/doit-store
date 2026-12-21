"use client";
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
