# Doit (دويت) – جسرك إلى الصين | YOUR BRIDGE TO CHINA

متجر إلكتروني لايف ستايل + منصة خدمات (طلاب، تجارة ومصادر، شحن، تسويق).
هذه النسخة هي **المرحلة 1 (MVP)**.

## ما الذي يعمل في الـ MVP؟

**الواجهة الأمامية**
- صفحة رئيسية: Hero، شريط الخدمات الأربع، التصنيفات، وصل حديثاً / الأكثر مبيعاً / تخفيضات، قسم "اطلب أي منتج من الصين".
- كتالوج: بحث، فلترة (تصنيف، سعر، تخفيضات، شحن مجاني)، ترتيب، تمرير لا نهائي.
- صفحة منتج: معرض صور + تكبير، لون/مقاس مع تنبيه المخزون، السعر قبل/بعد الخصم، نقاط الولاء، سياسة الإرجاع، منتجات مشابهة.
- سلة (محفوظة في المتصفح) + شريط الشحن المجاني + إتمام الطلب بالدفع عند الاستلام (COD).
  الأسعار والمخزون يُعاد التحقق منها من السيرفر عند تأكيد الطلب.
- تسجيل/دخول، "حسابي": الطلبات ونقاط Doit (تُضاف عند اكتمال الطلب).
- صفحات الخدمات الأربع: هبوط + نموذج طلب + تتبع بالرمز + حاسبة شحن/استيراد تقديرية.
- عربي (RTL) / English (LTR)، تبديل العملة (USD, SAR, AED, YER, CNY بأسعار صرف ثابتة للتجربة)، زر واتساب عائم.

**لوحة الإدارة `/ar/admin`** (للمستخدمين ADMIN/STAFF)
- نظرة عامة، إدارة المنتجات (إضافة/تعديل/حذف، صور، ألوان/مقاسات، خصم، مخزون)،
  إدارة الطلبات (فلترة، تغيير الحالة، طباعة، واتساب)، لوحة Kanban لطلبات الخدمات.

## التشغيل

المتطلبات: Node.js 18.18+ وقاعدة PostgreSQL (محلية أو Supabase/Neon).

```bash
npm install
cp .env.example .env        # ثم عدّل DATABASE_URL و AUTH_SECRET
npm run db:push             # إنشاء الجداول
npm run db:seed             # بيانات تجريبية + حساب الأدمن
npm run dev
```

افتح http://localhost:3000 (يحوّلك إلى `/ar`).

حساب الأدمن يُنشأ من `ADMIN_EMAIL` / `ADMIN_PASSWORD` في `.env` (الافتراضي في `.env.example`).
سجّل الدخول من صفحة "حسابي" ثم ادخل `/ar/admin`. **غيّر كلمة المرور قبل النشر.**

كود خصم تجريبي في الـ seed: `WELCOME10` (غير مفعّل في الواجهة بعد، المرحلة 2).

### Supabase / Neon
ضع رابط الاتصال في `DATABASE_URL`. مع Supabase استخدم رابط الـ pooler للإنتاج، وأضف `?pgbouncer=true` إن لزم.

## النشر (Vercel)
1. ارفع المشروع إلى GitHub واستورده في Vercel.
2. أضف متغيرات البيئة من `.env.example` (على الأقل `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`).
3. نفّذ `npx prisma db push` و `npm run db:seed` مرة واحدة ضد قاعدة الإنتاج.

## هيكل المجلدات

```
prisma/            schema.prisma + seed.ts
public/logo.png    شعار Doit
src/
  middleware.ts    توجيه اللغة (next-intl)
  i18n/            routing / request / navigation
  messages/        ar.json, en.json
  lib/             db, auth (JWT cookie), queries, pricing, currency, services
  store/           Zustand: cart, currency
  app/
    actions.ts     Server Actions (auth, orders, services, admin)
    api/products   JSON للتمرير اللانهائي
    [locale]/      الصفحات: / products cart checkout account services/[slug] admin/*
  components/      Header, Footer, ProductCard, ProductBuy, CartView, CheckoutForm, ...
```

## المراحل القادمة
- **2:** تقييمات بالصور، تفعيل الكوبونات واستخدام النقاط في الدفع، مفضلة، تتبع الطلب برقمه، إشعارات واتساب/إيميل (Twilio/Resend).
- **3:** حاسبات شحن واستيراد متقدمة، دفع إلكتروني (Stripe/PayPal).
- **4:** SEO، GA4/Meta Pixel، PWA، بحث Meilisearch، تخزين صور Cloudinary.

## ملاحظات
- أسعار الصرف في `src/lib/currency.ts` ثابتة للتجربة؛ اربطها بمزوّد أسعار قبل الإطلاق.
- صور الـ seed من picsum.photos وهي للتجربة فقط.
- الجداول المعرّفة في Prisma لميزات المراحل القادمة (Review, Coupon, Wishlist, Shipment, Banner, Page, Faq, ActivityLog) جاهزة، وواجهاتها لاحقاً.
