import fs from 'fs';

// 1) payments.ts
fs.mkdirSync('src/lib', { recursive: true });
fs.writeFileSync('src/lib/payments.ts', fs.readFileSync('/tmp/doit-payments.ts', 'utf8'));
console.log('✅ src/lib/payments.ts');

// 2) .env
const envPath = '.env';
let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
const setEnv = (content, key, val) => {
  const line = key + '="' + val + '"';
  const re = new RegExp('^' + key + '=.*$', 'm');
  if (re.test(content)) return content.replace(re, line);
  return content + (content.endsWith('\n') ? '' : '\n') + line + '\n';
};
const getEnv = (key) => {
  const m = env.match(new RegExp('^' + key + '="?([^"\n]*)"?', 'm'));
  return m ? m[1] : '';
};
const cleanVal = (v) => (!v || v.includes('أضف') || v.includes('اسمك')) ? '' : v;

env = setEnv(env, 'NEXT_PUBLIC_WHATSAPP_NUMBER', '967776381893');
env = setEnv(env, 'NEXT_PUBLIC_KURAIMI_ACCOUNT', '3222389468');
for (const k of ['NEXT_PUBLIC_JAIB_ACCOUNT', 'NEXT_PUBLIC_JAWALI_ACCOUNT', 'NEXT_PUBLIC_FLOOSAK_ACCOUNT', 'NEXT_PUBLIC_MCASH_ACCOUNT']) {
  const cur = getEnv(k);
  if (!cleanVal(cur)) env = setEnv(env, k, '');
}
if (/^NEXT_PUBLIC_KURAIMI_NAME=/m.test(env)) env = setEnv(env, 'NEXT_PUBLIC_KURAIMI_NAME', '');
fs.writeFileSync(envPath, env.trim() + '\n');
console.log('✅ .env: Kuraimi=3222389468 | WhatsApp=967776381893 | name hidden');

// 3) PaymentMethod enum
const schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
const em = schema.match(/enum\s+PaymentMethod\s*\{([\s\S]*?)\}/);
let vals = [];
if (em) {
  vals = em[1].split('\n')
    .map((l) => l.replace(/\/\/.*$/, '').trim().split(/\s+/)[0])
    .filter(Boolean)
    .filter((x) => !/^[}@]/.test(x));
}
const chosen = ['BANK', 'BANK_TRANSFER', 'COD', 'PAYPAL', 'CARD'].find((v) => vals.includes(v)) || vals[0] || 'COD';
console.log('PaymentMethod enum:', vals.join(', '));
console.log('Using paymentMethod:', chosen);

// 4) WhatsAppButton
fs.mkdirSync('src/components', { recursive: true });
fs.writeFileSync('src/components/WhatsAppButton.tsx', `"use client";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/payments";

export default function WhatsAppButton() {
  const url = buildWhatsAppUrl("مرحباً، أريد الاستفسار عن منتج من متجر Doit");
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl"
      aria-label="تواصل عبر واتساب"
    >
      <MessageCircle size={28} />
    </a>
  );
}
`);

// 5) ensure WhatsAppButton in layout
for (const lp of ['src/app/[locale]/layout.tsx', 'src/app/layout.tsx']) {
  if (!fs.existsSync(lp)) continue;
  let s = fs.readFileSync(lp, 'utf8');
  if (!s.includes('WhatsAppButton')) {
    if (/^["']use client["'];?/m.test(s)) s = s.replace(/^(["']use client["'];?)/m, '$1\nimport WhatsAppButton from "@/components/WhatsAppButton";');
    else s = 'import WhatsAppButton from "@/components/WhatsAppButton";\n' + s;
    if (s.includes('</body>')) s = s.replace('</body>', '  <WhatsAppButton />\n      </body>');
    else if (/<body[^>]*>/.test(s)) s = s.replace(/<body([^>]*)>/, '<body$1>\n        <WhatsAppButton />');
    fs.writeFileSync(lp, s);
    console.log('✅ WhatsAppButton added to ' + lp);
  }
}

// 6) CheckoutForm
const cfPath = 'src/components/CheckoutForm.tsx';
let cf = fs.readFileSync(cfPath, 'utf8');

cf = cf.replace('import { useTranslations } from "next-intl";', 'import { useLocale, useTranslations } from "next-intl";');
cf = cf.replace(
  'import { CheckCircle2, MessageCircle } from "lucide-react";',
  'import { CheckCircle2, MessageCircle } from "lucide-react";\nimport { YEMEN_WALLETS, WHATSAPP_NUMBER, getWallet, type YemenPaymentMethod } from "@/lib/payments";'
);

if (!cf.includes('const isAr =')) {
  cf = cf.replace(
    '  const tCommon = useTranslations("common");',
    '  const tCommon = useTranslations("common");\n  const locale = useLocale();\n  const isAr = locale === "ar";'
  );
}

if (!cf.includes('walletId')) {
  cf = cf.replace(
    '  const [orderNo, setOrderNo] = useState<string | null>(null);',
    `  const [orderNo, setOrderNo] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<YemenPaymentMethod>("kuraimi");
  const [paymentRef, setPaymentRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [placed, setPlaced] = useState<{ number: string; total: number; walletId: YemenPaymentMethod; paymentRef: string; name: string; phone: string; city: string; address: string; items: string } | null>(null);`
  );
}

const submitSnippet = fs.readFileSync('/tmp/doit-submit.txt', 'utf8').replace(/__PAYMENT_METHOD__/g, JSON.stringify(chosen));
const submitRe = /  function submit\(e: React\.FormEvent\) \{[\s\S]*?\n  \}\n\n  if \(orderNo\) \{/;
if (submitRe.test(cf)) {
  cf = cf.replace(
    submitRe,
    `  const copyAccount = async (text: string) => {\n    try {\n      await navigator.clipboard.writeText(text);\n      setCopied(true);\n      setTimeout(() => setCopied(false), 2000);\n    } catch {}\n  };\n\n` + submitSnippet + `\n\n  if (orderNo) {`
  );
  console.log('✅ submit replaced');
} else {
  console.log('❌ submit pattern not found');
}

const successSnippet = fs.readFileSync('/tmp/doit-success.txt', 'utf8');
const successRe = /  if \(orderNo\) \{[\s\S]*?\n  \}\n\n  if \(lines\.length === 0\) \{/;
if (successRe.test(cf)) {
  cf = cf.replace(successRe, successSnippet + `\n\n  if (lines.length === 0) {`);
  console.log('✅ success block replaced');
} else {
  console.log('❌ success pattern not found');
}

const paymentSnippet = fs.readFileSync('/tmp/doit-payment.txt', 'utf8');
const payRe = /\n\s*<div>\s*<div className="label">\{t\("payment"\)\}<\/div>[\s\S]*?<\/div>\s*<\/div>/;
if (payRe.test(cf)) {
  cf = cf.replace(payRe, '\n' + paymentSnippet);
  console.log('✅ payment section replaced');
} else {
  console.log('❌ payment pattern not found');
}

if (!cf.includes('PAYMENT_METHOD_VALUE')) {
  cf = cf.replace(
    /export default function CheckoutForm/,
    `const PAYMENT_METHOD_VALUE = ${JSON.stringify(chosen)} as const;\n\nexport default function CheckoutForm`
  );
}

fs.writeFileSync(cfPath, cf);
console.log('✅ CheckoutForm.tsx updated');
