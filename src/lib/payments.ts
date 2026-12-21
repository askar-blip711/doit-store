export type YemenPaymentMethod = "kuraimi" | "jaib" | "jawali" | "floosak" | "mcash";

export interface YemenWallet {
  id: YemenPaymentMethod;
  nameAr: string;
  nameEn: string;
  color: string;
  badge: string;
  accountLabelAr: string;
  accountNumber: string;
  noteAr: string;
  noteEn: string;
}

const clean = (v?: string) => {
  const s = (v || "").trim();
  if (!s) return "";
  if (s.includes("أضف") || s.includes("اسمك")) return "";
  return s;
};

export const YEMEN_WALLETS: YemenWallet[] = [
  {
    id: "kuraimi",
    nameAr: "حوالة الكريمي (دولار)",
    nameEn: "Al-Kuraimi Transfer (USD)",
    color: "#0b4da2",
    badge: "K",
    accountLabelAr: "رقم الحساب بالدولار",
    accountNumber: clean(process.env.NEXT_PUBLIC_KURAIMI_ACCOUNT) || "3222389468",
    noteAr: "حوّل المبلغ إلى الحساب أعلاه بالدولار، ثم أدخل رقم العملية أو أرسل صورة الإشعار عبر واتساب.",
    noteEn: "Transfer the amount to the USD account above, then enter the reference or send the receipt via WhatsApp.",
  },
  {
    id: "jaib",
    nameAr: "محفظة جيب (Jaib)",
    nameEn: "Jaib Wallet",
    color: "#16a34a",
    badge: "J",
    accountLabelAr: "رقم محفظة جيب",
    accountNumber: clean(process.env.NEXT_PUBLIC_JAIB_ACCOUNT) || "776381893",
    noteAr: "حوّل إلى رقم محفظة جيب ثم أدخل رقم العملية.",
    noteEn: "Transfer to Jaib wallet, then enter the reference.",
  },
  {
    id: "jawali",
    nameAr: "محفظة جوالي (Jawali)",
    nameEn: "Jawali Wallet",
    color: "#7c3aed",
    badge: "J",
    accountLabelAr: "رقم محفظة جوالي",
    accountNumber: clean(process.env.NEXT_PUBLIC_JAWALI_ACCOUNT) || "776381893",
    noteAr: "حوّل إلى رقم جوالي ثم أدخل رقم العملية.",
    noteEn: "Transfer to Jawali wallet, then enter the reference.",
  },
  {
    id: "floosak",
    nameAr: "محفظة فلوسك (Floosak)",
    nameEn: "Floosak Wallet",
    color: "#ea580c",
    badge: "F",
    accountLabelAr: "رقم محفظة فلوسك",
    accountNumber: clean(process.env.NEXT_PUBLIC_FLOOSAK_ACCOUNT) || "776381893",
    noteAr: "حوّل إلى رقم فلوسك ثم أدخل رقم العملية.",
    noteEn: "Transfer to Floosak wallet, then enter the reference.",
  },
  {
    id: "mcash",
    nameAr: "محفظة كاش",
    nameEn: "Cash Wallet",
    color: "#dc2626",
    badge: "M",
    accountLabelAr: "رقم محفظة كاش",
    accountNumber: clean(process.env.NEXT_PUBLIC_MCASH_ACCOUNT) || "776381893",
    noteAr: "حوّل عبر محفظة كاش ثم أدخل رقم العملية.",
    noteEn: "Transfer via Cash Wallet, then enter the reference.",
  },
];

export const WHATSAPP_NUMBER = clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) || "967776381893";

export function getWallet(id: string) {
  return YEMEN_WALLETS.find((w) => w.id === id);
}

export function buildWhatsAppUrl(message: string) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}
