import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const img = (seed: string, n = 3) =>
  Array.from({ length: n }, (_, i) => `https://picsum.photos/seed/${seed}-${i}/800/1000`);

const categories = [
  { slug: "women", nameAr: "نسائي", nameEn: "Women" },
  { slug: "men", nameAr: "رجالي", nameEn: "Men" },
  { slug: "kids", nameAr: "أطفال", nameEn: "Kids" },
  { slug: "beauty", nameAr: "جمال", nameEn: "Beauty" },
  { slug: "home", nameAr: "منزل", nameEn: "Home" },
  { slug: "electronics", nameAr: "إلكترونيات", nameEn: "Electronics" },
  { slug: "accessories", nameAr: "إكسسوارات", nameEn: "Accessories" },
];

type P = {
  slug: string;
  cat: string;
  ar: string;
  en: string;
  dAr: string;
  dEn: string;
  price: number;
  compare?: number;
  stock: number;
  colors?: string[];
  sizes?: string[];
  free?: boolean;
  featured?: boolean;
  sold?: number;
};

const products: P[] = [
  { slug: "floral-summer-dress", cat: "women", ar: "فستان صيفي مزهّر", en: "Floral Summer Dress", dAr: "فستان خفيف بقصّة أنيقة مناسب للصيف والمناسبات.", dEn: "Light dress with an elegant cut, perfect for summer and occasions.", price: 18.5, compare: 29, stock: 60, colors: ["أبيض", "وردي", "أزرق"], sizes: ["S", "M", "L", "XL"], featured: true, sold: 320 },
  { slug: "women-knit-cardigan", cat: "women", ar: "كارديجان صوف نسائي", en: "Women Knit Cardigan", dAr: "كارديجان دافئ ناعم الملمس.", dEn: "Warm, soft-touch knit cardigan.", price: 22, stock: 40, colors: ["بيج", "رمادي"], sizes: ["M", "L", "XL"], sold: 150 },
  { slug: "elegant-abaya-set", cat: "women", ar: "طقم عباءة أنيق", en: "Elegant Abaya Set", dAr: "عباءة بتطريز ناعم مع وشاح.", dEn: "Abaya with subtle embroidery and matching scarf.", price: 35, compare: 49, stock: 25, colors: ["أسود", "كحلي"], sizes: ["52", "54", "56"], featured: true, sold: 210 },
  { slug: "mens-casual-hoodie", cat: "men", ar: "هودي رجالي كاجوال", en: "Men's Casual Hoodie", dAr: "هودي قطني مريح للاستخدام اليومي.", dEn: "Comfortable cotton hoodie for everyday wear.", price: 19.9, compare: 27, stock: 80, colors: ["أسود", "كحلي", "رمادي"], sizes: ["M", "L", "XL", "XXL"], featured: true, sold: 410 },
  { slug: "mens-slim-jeans", cat: "men", ar: "جينز رجالي سليم", en: "Men's Slim Jeans", dAr: "جينز بقصّة سليم ومرونة عالية.", dEn: "Slim-fit stretch jeans.", price: 21, stock: 55, colors: ["أزرق غامق", "أسود"], sizes: ["30", "32", "34", "36"], sold: 190 },
  { slug: "kids-cartoon-tshirt", cat: "kids", ar: "تيشيرت أطفال كرتوني", en: "Kids Cartoon T-Shirt", dAr: "قطن ناعم مناسب لبشرة الأطفال.", dEn: "Soft cotton, gentle on kids' skin.", price: 6.5, stock: 120, colors: ["أصفر", "أخضر"], sizes: ["4Y", "6Y", "8Y", "10Y"], free: true, sold: 260 },
  { slug: "kids-sneakers", cat: "kids", ar: "حذاء رياضي للأطفال", en: "Kids Sneakers", dAr: "حذاء خفيف بنعل مطاطي مانع للانزلاق.", dEn: "Lightweight sneakers with a non-slip sole.", price: 14, compare: 20, stock: 45, colors: ["أبيض", "وردي"], sizes: ["28", "30", "32", "34"], sold: 120 },
  { slug: "vitamin-c-serum", cat: "beauty", ar: "سيروم فيتامين سي", en: "Vitamin C Serum", dAr: "سيروم لإشراقة البشرة، 30 مل.", dEn: "Brightening serum, 30 ml.", price: 9.9, compare: 15, stock: 200, free: true, featured: true, sold: 520 },
  { slug: "makeup-brush-set", cat: "beauty", ar: "طقم فرش مكياج 12 قطعة", en: "12-Piece Makeup Brush Set", dAr: "فرش ناعمة مع حقيبة سفر.", dEn: "Soft brushes with a travel pouch.", price: 12.5, stock: 90, colors: ["وردي", "أسود"], sold: 240 },
  { slug: "led-table-lamp", cat: "home", ar: "مصباح مكتب LED", en: "LED Desk Lamp", dAr: "إضاءة قابلة للتعديل مع شحن USB.", dEn: "Adjustable light with USB charging.", price: 16, compare: 24, stock: 70, colors: ["أبيض", "أسود"], sold: 175 },
  { slug: "storage-organizer-box", cat: "home", ar: "صندوق تنظيم متعدد الأغراض", en: "Multi-purpose Storage Organizer", dAr: "صندوق قابل للطي لتنظيم الغرف.", dEn: "Foldable organizer for tidy rooms.", price: 8.5, stock: 150, free: true, sold: 300 },
  { slug: "wireless-earbuds-x5", cat: "electronics", ar: "سماعات لاسلكية X5", en: "Wireless Earbuds X5", dAr: "بلوتوث 5.3، عزل ضوضاء، بطارية 24 ساعة.", dEn: "Bluetooth 5.3, noise isolation, 24h battery.", price: 17.9, compare: 32, stock: 100, colors: ["أبيض", "أسود"], featured: true, sold: 680 },
  { slug: "smart-watch-s9", cat: "electronics", ar: "ساعة ذكية S9", en: "Smart Watch S9", dAr: "شاشة AMOLED، مراقبة النبض والنوم.", dEn: "AMOLED display, heart-rate and sleep tracking.", price: 29, compare: 45, stock: 35, colors: ["أسود", "فضي"], featured: true, sold: 390 },
  { slug: "fast-charger-65w", cat: "electronics", ar: "شاحن سريع 65 واط", en: "65W Fast Charger", dAr: "منفذان USB-C وUSB-A.", dEn: "Dual USB-C and USB-A ports.", price: 11.5, stock: 130, free: true, sold: 450 },
  { slug: "gold-plated-necklace", cat: "accessories", ar: "قلادة مطلية بالذهب", en: "Gold-Plated Necklace", dAr: "تصميم عصري مقاوم للصدأ.", dEn: "Modern, tarnish-resistant design.", price: 7.9, compare: 12, stock: 85, colors: ["ذهبي", "فضي"], sold: 280 },
  { slug: "leather-crossbody-bag", cat: "accessories", ar: "حقيبة كروس جلد", en: "Leather Crossbody Bag", dAr: "حقيبة عملية بأربعة جيوب.", dEn: "Practical bag with four pockets.", price: 24, compare: 38, stock: 30, colors: ["أسود", "بني"], sold: 160 },
];

async function main() {
  console.log("Seeding…");

  // Admin
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@doit.example";
  const adminPass = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Doit Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPass, 10),
      role: "ADMIN",
    },
  });

  // Categories
  const catIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { nameAr: c.nameAr, nameEn: c.nameEn, sortOrder: i },
      create: { ...c, sortOrder: i, image: `https://picsum.photos/seed/cat-${c.slug}/400/400` },
    });
    catIds[c.slug] = row.id;
  }

  // Products
  for (const p of products) {
    const variants: Prisma.ProductVariantCreateWithoutProductInput[] = [];
    const colors = p.colors ?? [undefined as unknown as string];
    const sizes = p.sizes ?? [undefined as unknown as string];
    for (const color of colors) {
      for (const size of sizes) {
        variants.push({
          color: color ?? null,
          size: size ?? null,
          stock: Math.max(2, Math.floor(p.stock / (colors.length * sizes.length))),
        });
      }
    }
    const data = {
      titleAr: p.ar,
      titleEn: p.en,
      descriptionAr: p.dAr,
      descriptionEn: p.dEn,
      priceUsd: p.price,
      compareAtUsd: p.compare ?? null,
      images: img(p.slug),
      stock: p.stock,
      freeShipping: !!p.free,
      isFeatured: !!p.featured,
      soldCount: p.sold ?? 0,
      ratingAvg: 4 + Math.round(Math.random() * 9) / 10,
      ratingCount: 5 + Math.floor(Math.random() * 90),
      pointsReward: Math.round(p.price),
      categoryId: catIds[p.cat],
    };
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await prisma.product.update({ where: { slug: p.slug }, data });
    } else {
      await prisma.product.create({ data: { slug: p.slug, ...data, variants: { create: variants } } });
    }
  }

  // Coupons
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", type: "PERCENT", value: 10, minOrderUsd: 20 },
  });

  // Banners
  if ((await prisma.banner.count()) === 0) {
    await prisma.banner.createMany({
      data: [
        { titleAr: "تخفيضات الشتاء", titleEn: "Winter Sale", subtitleAr: "خصومات تصل إلى 50%", subtitleEn: "Up to 50% off", image: "https://picsum.photos/seed/banner1/1600/700", link: "/products?sale=1", sortOrder: 1 },
        { titleAr: "اطلب من الصين مباشرة", titleEn: "Order direct from China", subtitleAr: "نشتري ونشحن لك", subtitleEn: "We buy and ship for you", image: "https://picsum.photos/seed/banner2/1600/700", link: "/services/trading", sortOrder: 2 },
      ],
    });
  }

  // Settings
  const settings: Record<string, string> = {
    freeShippingThresholdUsd: "50",
    flatShippingUsd: "6",
    pointsPerUsd: "1",
    pointValueUsd: "0.01",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "967700000000",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  // FAQ
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: [
        { questionAr: "كم تستغرق مدة الشحن؟", questionEn: "How long does shipping take?", answerAr: "من 10 إلى 20 يوم عمل حسب الوجهة.", answerEn: "10 to 20 business days depending on destination.", sortOrder: 1 },
        { questionAr: "ما طرق الدفع المتاحة؟", questionEn: "Which payment methods are available?", answerAr: "الدفع عند الاستلام حالياً، والبطاقات وPayPal قريباً.", answerEn: "Cash on delivery for now; cards and PayPal coming soon.", sortOrder: 2 },
      ],
    });
  }

  // Sample service request
  if ((await prisma.serviceRequest.count()) === 0) {
    await prisma.serviceRequest.createMany({
      data: [
        { code: "SRV-DEMO01", type: "EDUCATION", name: "طالب تجريبي", phone: "967700000001", details: "أرغب بقبول جامعي في تخصص هندسة الحاسوب بالصين." },
        { code: "SRV-DEMO02", type: "TRADING", name: "تاجر تجريبي", phone: "967700000002", details: "RFQ: 500 قطعة سماعات بلوتوث، السعر المستهدف 4 دولار." },
        { code: "SRV-DEMO03", type: "LOGISTICS", name: "عميل شحن", phone: "967700000003", details: "تجميع 5 طرود من غوانزو." },
        { code: "SRV-DEMO04", type: "MARKETING", name: "صاحب علامة", phone: "967700000004", details: "تصميم هوية بصرية وحملة إعلانية." },
      ],
    });
  }

  console.log("Done. Admin:", adminEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
