import fs from "fs";

const files = [
  "src/app/[locale]/layout.tsx",
  "src/app/layout.tsx",
].filter((f) => fs.existsSync(f));

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");

  // 1) إضافة الاستيراد إن لم يكن موجوداً
  if (!s.includes("@vercel/analytics/next")) {
    // ضعه بعد أول سطر use client إن وجد، أو في بداية الملف
    if (/^["']use client["'];?/m.test(s)) {
      s = s.replace(/^(["']use client["'];?)\s*/m, '$1\nimport { Analytics } from "@vercel/analytics/next";\n');
    } else {
      s = 'import { Analytics } from "@vercel/analytics/next";\n' + s;
    }
    console.log("✅ تمت إضافة الاستيراد في", file);
  } else {
    console.log("ℹ️ الاستيراد موجود مسبقاً في", file);
  }

  // 2) إضافة الوسم <Analytics /> قبل </body> إن لم يكن موجوداً
  if (!/<Analytics\s*\/>/.test(s)) {
    if (/<\/body>/.test(s)) {
      s = s.replace(/<\/body>/, '  <Analytics />\n      </body>');
      console.log("✅ تمت إضافة <Analytics /> في", file);
    } else {
      console.log("⚠️ لم أجد </body> في", file);
    }
  } else {
    console.log("ℹ️ وسم <Analytics /> موجود مسبقاً في", file);
  }

  fs.writeFileSync(file, s);
}
