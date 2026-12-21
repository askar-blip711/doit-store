import fs from 'fs';

const phone = '776381893';

// 1) تحديث .env
const envPath = '.env';
let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

const setEnv = (content, key, val) => {
  const line = `${key}="${val}"`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  if (re.test(content)) return content.replace(re, line);
  return content + (content.endsWith('\n') ? '' : '\n') + line + '\n';
};

env = setEnv(env, 'NEXT_PUBLIC_WHATSAPP_NUMBER', '967776381893');
env = setEnv(env, 'NEXT_PUBLIC_KURAIMI_ACCOUNT', '3222389468');
env = setEnv(env, 'NEXT_PUBLIC_JAIB_ACCOUNT', phone);
env = setEnv(env, 'NEXT_PUBLIC_JAWALI_ACCOUNT', phone);
env = setEnv(env, 'NEXT_PUBLIC_FLOOSAK_ACCOUNT', phone);
env = setEnv(env, 'NEXT_PUBLIC_MCASH_ACCOUNT', phone);

// إخفاء الاسم
for (const k of ['NEXT_PUBLIC_KURAIMI_NAME', 'NEXT_PUBLIC_JAIB_NAME', 'NEXT_PUBLIC_JAWALI_NAME', 'NEXT_PUBLIC_FLOOSAK_NAME', 'NEXT_PUBLIC_MCASH_NAME']) {
  if (new RegExp(`^${k}=`, 'm').test(env)) env = setEnv(env, k, '');
}

fs.writeFileSync(envPath, env.trim() + '\n');
console.log('✅ تم تحديث أرقام المحافظ في .env');

// 2) تحديث payments.ts (قيم افتراضية احتياطية + إخفاء الاسم)
const payPath = 'src/lib/payments.ts';
let pay = fs.readFileSync(payPath, 'utf8');

// تحديث أرقام المحافظ
pay = pay.replace(
  /(id:\s*"jaib"[\s\S]*?accountNumber:\s*)clean\(process\.env\.NEXT_PUBLIC_JAIB_ACCOUNT\),/,
  `$1clean(process.env.NEXT_PUBLIC_JAIB_ACCOUNT) || "${phone}",`
);
pay = pay.replace(
  /(id:\s*"jawali"[\s\S]*?accountNumber:\s*)clean\(process\.env\.NEXT_PUBLIC_JAWALI_ACCOUNT\),/,
  `$1clean(process.env.NEXT_PUBLIC_JAWALI_ACCOUNT) || "${phone}",`
);
pay = pay.replace(
  /(id:\s*"floosak"[\s\S]*?accountNumber:\s*)clean\(process\.env\.NEXT_PUBLIC_FLOOSAK_ACCOUNT\),/,
  `$1clean(process.env.NEXT_PUBLIC_FLOOSAK_ACCOUNT) || "${phone}",`
);
pay = pay.replace(
  /(id:\s*"mcash"[\s\S]*?accountNumber:\s*)clean\(process\.env\.NEXT_PUBLIC_MCASH_ACCOUNT\),/,
  `$1clean(process.env.NEXT_PUBLIC_MCASH_ACCOUNT) || "${phone}",`
);

fs.writeFileSync(payPath, pay);
console.log('✅ تم تحديث src/lib/payments.ts');
