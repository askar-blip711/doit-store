import fs from 'fs';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const colors = [['#e3f2fd','#1976d2','🛍️'],['#fce4ec','#c2185b','👗'],['#fff8e1','#f57f17','🧸'],['#f3e5f5','#7b1fa2','💄'],['#e8eaf6','#303f9f','🎧'],['#e0f2f1','#00796b','🏠'],['#fff3e0','#e65100','👜']];
const pick = (t='') => /نسائي|women|dress|فستان|حقيبة|كروس|حذاء|ملابس/.test(t)?colors[1]:/أطفال|kids|طفل|لعبة/.test(t)?colors[2]:/جمال|عطر|مكياج|كريم|عناية|beauty/.test(t)?colors[3]:/إلكترون|electronics|شاحن|سماعة|ذكية|ساعة|هاتف/.test(t)?colors[4]:/منزل|مطبخ|home|كرسي|طاولة/.test(t)?colors[5]:/رجالي|men|قلادة|ذهب|إكسسوار/.test(t)?colors[6]:colors[0];
const svg = (txt, sub, c, w=600, h=750) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${c[0]}"/><circle cx="50%" cy="42%" r="${Math.min(w,h)*0.22}" fill="#fff" opacity=".7"/><text x="50%" y="48%" font-size="${Math.min(w,h)*0.18}" text-anchor="middle">${c[2]}</text><text x="50%" y="68%" font-size="28" font-weight="bold" fill="${c[1]}" text-anchor="middle" font-family="Arial">${txt.slice(0,24)}</text><text x="50%" y="76%" font-size="18" fill="${c[1]}" text-anchor="middle" font-family="Arial">${sub.slice(0,30)}</text><text x="50%" y="90%" font-size="16" fill="${c[1]}" opacity=".7" text-anchor="middle" font-family="Arial">Doit — جسرك إلى الصين</text></svg>`;
fs.mkdirSync('public/images/products',{recursive:true});
fs.mkdirSync('public/images/categories',{recursive:true});
const run = async () => {
  const ps = await prisma.product.findMany();
  for (const p of ps) {
    const k = Object.keys(p);
    const name = p.titleAr || p.nameAr || p.titleEn || p.nameEn || p.title || p.name || `منتج ${p.id}`;
    const en = p.titleEn || p.nameEn || p.subtitle || 'Doit Store';
    const slug = p.slug || `p-${p.id}`;
    const fn = `public/images/products/${slug}.svg`;
    fs.writeFileSync(fn, svg(name, en, pick(name+' '+en+' '+slug)));
    const u = `/images/products/${slug}.svg`;
    const d = {};
    for (const f of ['image','imageUrl','coverImage','thumbnail','mainImage','img']) if (k.includes(f)) d[f]=u;
    if (k.includes('images')) d.images=[u];
    if (Object.keys(d).length) await prisma.product.update({where:{id:p.id}, data:d});
  }
  const cs = await prisma.category.findMany();
  for (const c of cs) {
    const k = Object.keys(c);
    const name = c.nameAr || c.titleAr || c.nameEn || c.titleEn || c.name || `تصنيف ${c.id}`;
    const slug = c.slug || `c-${c.id}`;
    const fn = `public/images/categories/${slug}.svg`;
    fs.writeFileSync(fn, svg(name, '', pick(name+' '+slug), 300, 300));
    const u = `/images/categories/${slug}.svg`;
    const d = {};
    for (const f of ['image','imageUrl','coverImage','thumbnail','icon']) if (k.includes(f)) d[f]=u;
    if (Object.keys(d).length) await prisma.category.update({where:{id:c.id}, data:d});
  }
  console.log('DONE! Products:', ps.length, 'Categories:', cs.length);
};
run().catch(e=>{console.error(e); process.exit(1)}).finally(()=>prisma.$disconnect());
