"use client";

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="text-sm font-bold text-navy underline">
      Print
    </button>
  );
}
