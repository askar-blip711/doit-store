import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import type { ReactNode } from "react";

// The real <html suppressHydrationWarning> lives in [locale]/layout.tsx so lang/dir follow the locale.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
