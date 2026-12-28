import fs from "fs";

const files = [
  "src/app/[locale]/layout.tsx",
  "src/app/layout.tsx",
].filter((f) => fs.existsSync(f));

for (const file of files) {
  let s = fs.readFileSync(file, "utf8");

  if (!s.includes("@vercel/analytics/next")) {
    if (/^["']use client["'];?/m.test(s)) {
      s = s.replace(/^(["']use client["'];?)\s*/m, '$1\nimport { Analytics } from "@vercel/analytics/next";\n');
    } else {
      s = 'import { Analytics } from "@vercel/analytics/next";\n' + s;
    }
    console.log("✅ تم إضافة الاستيراد في", file);
  } else {
    console.log("ℹ️ الاستيراد موجود مسبقاً في", file);
  }

  if (!/<Analytics\s*\/>/.test(s)) {
    if (/<\/body>/.test(s)) {
      s = s.replace(/<\/body>/, '  <Analytics />\n      </body>');
      console.log("✅ تم إضافة <Analytics /> في", file);
    } else {
      console.log("⚠️ لم أجد </body> في", file);
    }
  } else {
    console.log("ℹ️ وسم <Analytics /> موجود مسبقاً في", file);
  }

  fs.writeFileSync(file, s);
}
