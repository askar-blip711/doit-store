import fs from 'fs';

// 1) تحديث .env
const envPath = '.env';
let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

const setEnv = (content, key, val) => {
  const re = new RegExp(`^${key}=.*$`, 'm');
  if (re.test(content)) return content.replace(re, `${key}="${val}"`);
  return content + `\n${key}="${val}"`;
};

env = setEnv(env, 'NEXT_PUBLIC_WHATSAPP_NUMBER', '967776381893');
env = setEnv(env, 'NEXT_PUBLIC_KURAIMI_ACCOUNT', '3222389468');
env = setEnv(env, 'NEXT_PUBLIC_KURAIMI_NAME', ''); // مخفي
fs.writeFileSync(envPath, env.trim() + '\n');
console.log('✅ تم تحديث رقم الكريمي (3222389468) وإخفاء الاسم في .env');

// 2) تحديث ملف المحافظ
fs.mkdirSync('src/lib', { recursive: true });
fs.writeFileSync('src/lib/payments.ts', `export type YemenPaymentMethod = "kuraimi" | "jaib" | "jawali" | "floosak" | "mcash";

export interface YemenWallet {
  id: YemenPaymentMethod;
  nameAr: string;
  nameEn: string;
  color: string;
  badge: string;
  accountLabelAr: string;
  accountNumber: string;
  enabled: boolean;
  noteAr: string;
  noteEn: string;
}

const clean = (v?: string) => (v || "").trim();

export const YEMEN_WALLETS: YemenWallet[] = [
  {
    id: "kuraimi",
    nameAr: "حوالة الكريمي (دولار)",
    nameEn: "Al-Kuraimi Transfer (USD)",
    color: "#0b4da2",
    badge: "K",
    accountLabelAr: "رقم الحساب بالدولار",
    accountNumber: clean(process.env.NEXT_PUBLIC_KURAIMI_ACCOUNT) || "3222389468",
    enabled: true,
    noteAr: "حوّل المبلغ إلى الحساب أعلاه (بالدولار)، ثم أدخل رقم العملية / الإشعار وسنتواصل معك عبر واتساب.",
    noteEn: "Transfer the amount to the USD account above, then enter the reference number.",
  },
  {
    id: "jaib",
    nameAr: "محفظة جيب (Jaib)",
    nameEn: "Jaib Wallet",
    color: "#16a34a",
    badge: "J",
    accountLabelAr: "رقم محفظة جيب",
    accountNumber: clean(process.env.NEXT_PUBLIC_JAIB_ACCOUNT),
    enabled: Boolean(clean(process.env.NEXT_PUBLIC_JAIB_ACCOUNT)),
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
    accountNumber: clean(process.env.NEXT_PUBLIC_JAWALI_ACCOUNT),
    enabled: Boolean(clean(process.env.NEXT_PUBLIC_JAWALI_ACCOUNT)),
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
    accountNumber: clean(process.env.NEXT_PUBLIC_FLOOSAK_ACCOUNT),
    enabled: Boolean(clean(process.env.NEXT_PUBLIC_FLOOSAK_ACCOUNT)),
    noteAr: "حوّل إلى رقم فلوسك ثم أدخل رقم العملية.",
    noteEn: "Transfer to Floosak wallet, then enter the reference.",
  },
  {
    id: "mcash",
    nameAr: "مكاش (M-Cash)",
    nameEn: "M-Cash",
    color: "#dc2626",
    badge: "M",
    accountLabelAr: "رقم مكاش",
    accountNumber: clean(process.env.NEXT_PUBLIC_MCASH_ACCOUNT),
    enabled: Boolean(clean(process.env.NEXT_PUBLIC_MCASH_ACCOUNT)),
    noteAr: "حوّل عبر مكاش ثم أدخل رقم العملية.",
    noteEn: "Transfer via M-Cash, then enter the reference.",
  },
];

export const WHATSAPP_NUMBER =
  clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) || "967776381893";

export function buildWhatsAppUrl(message: string) {
  return \`https://wa.me/\${WHATSAPP_NUMBER}?text=\${encodeURIComponent(message)}\`;
}
`);
console.log('✅ تم تحديث src/lib/payments.ts وإخفاء الاسم الشخصي');
