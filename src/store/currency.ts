"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CurrencyCode } from "@/lib/currency";

type State = { currency: CurrencyCode; setCurrency: (c: CurrencyCode) => void };

export const useCurrency = create<State>()(
  persist(
    (set) => ({ currency: "USD", setCurrency: (currency) => set({ currency }) }),
    { name: "doit-currency" },
  ),
);
