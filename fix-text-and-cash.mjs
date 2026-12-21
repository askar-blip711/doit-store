import fs from 'fs';
import path from 'path';

/* 1) تعديل CheckoutForm.tsx وإزالة جملة "صاحبنا في الصين" نهائياً */
const cfPath = 'src/components/CheckoutForm.tsx';
if (fs.existsSync(cfPath)) {
  let s = fs.readFileSync(cfPath, 'utf8');

  // استبدال كتلة الجملة كاملة (حتى لو كانت على عدة أسطر)
  s = s.replace(
    /\{isAr\s*\?\s*["']بعد التحويل[\s\S]*?["']\s*:\s*["']After transfer[\s\S]*?["']\}/g,
    `{isAr
              ? "بعد التحويل أرسل صورة الإشعار عبر واتساب لتأكيد طلبك."
              : "After transfer, send the receipt via WhatsApp to confirm your order."}`
  );

  // استبدال مباشر لأي بقايا من النص القديم
  s = s.replace(
    /بعد التحويل أرسل صورة الإشعار عبر واتساب\.?\s*سيتم تحويل طلبك لصاحبنا في الصين بعد تأكيد الدفع\.?/g,
    "بعد التحويل أرسل صورة الإشعار عبر واتساب لتأكيد طلبك."
  );
  s = s.replace(
    /After transfer, send the receipt via WhatsApp\.?\s*Your order will be forwarded to our partner in China after payment confirmation\.?/g,
    "After transfer, send the receipt via WhatsApp to confirm your order."
  );

  // تنظيف أي أثر لكلمة "صاحبنا في الصين" أو "partner in China"
  s = s.replace(/[^"'\n]*صاحبنا في الصين[^"'\n]*/g, "");
  s = s.replace(/[^"'\n]*partner in China[^"'\n]*/gi, "");

  fs.writeFileSync(cfPath, s);
  console.log('✅ تم تنظيف النص في CheckoutForm.tsx');
}

/* 2) تغيير اسم "مكاش (M-Cash)" إلى "محفظة كاش" */
const payPath = 'src/lib/payments.ts';
if (fs.existsSync(payPath)) {
  let p = fs.readFileSync(payPath, 'utf8');

  p = p.replace(/مكاش\s*\(M-Cash\)/g, 'محفظة كاش');
  p = p.replace(/nameEn:\s*["']M-Cash["']/g, 'nameEn: "Cash Wallet"');
  p = p.replace(/رقم مكاش/g, 'رقم محفظة كاش');
  p = p.replace(/حوّل عبر مكاش/g, 'حوّل عبر محفظة كاش');
  p = p.replace(/Transfer via M-Cash/g, 'Transfer via Cash Wallet');

  fs.writeFileSync(payPath, p);
  console.log('✅ تم تغيير الاسم إلى "محفظة كاش" في payments.ts');
}

/* 3) فحص شامل لأي ملفات أخرى داخل src و messages */
function walk(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !['node_modules', '.next'].includes(e.name)) out = out.concat(walk(full));
    else if (/\.(tsx?|jsx?|json)$/.test(e.name)) out.push(full);
  }
  return out;
}

const allFiles = [...walk('src'), ...walk('messages')];
for (const f of allFiles) {
  if (f.endsWith('CheckoutForm.tsx') || f.endsWith('payments.ts')) continue;
  let c = fs.readFileSync(f, 'utf8');
  const before = c;
  c = c.replace(/مكاش\s*\(M-Cash\)/g, 'محفظة كاش');
  c = c.replace(/[^"'\n]*صاحبنا في الصين[^"'\n]*/g, '');
  if (c !== before) {
    fs.writeFileSync(f, c);
    console.log('✅ تم التنظيف في:', f);
  }
}
