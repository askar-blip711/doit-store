import fs from "fs";

// 1) إضافة engines.node = 20 إلى package.json
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
pkg.engines = { ...(pkg.engines || {}), node: "20" };
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
console.log("✅ تمت إضافة engines.node = 20 إلى package.json");

// 2) إنشاء .nvmrc
fs.writeFileSync(".nvmrc", "20\n");
console.log("✅ تم إنشاء .nvmrc");

// 3) التأكد من serverExternalPackages في next.config.mjs مع الحفاظ على next-intl
if (fs.existsSync("next.config.mjs")) {
  let cfg = fs.readFileSync("next.config.mjs", "utf8");
  if (!cfg.includes("serverExternalPackages")) {
    cfg = cfg.replace(/const\s+nextConfig\s*=\s*\{/, 'const nextConfig = {\n  serverExternalPackages: ["@prisma/client"],');
    fs.writeFileSync("next.config.mjs", cfg);
    console.log("✅ تمت إضافة serverExternalPackages إلى next.config.mjs");
  } else {
    console.log("ℹ️ serverExternalPackages موجود مسبقاً");
  }
}

// 4) التأكد من "use client" في ProductForm.tsx
const pf = "src/components/admin/ProductForm.tsx";
if (fs.existsSync(pf)) {
  let s = fs.readFileSync(pf, "utf8");
  if (!/^\s*["']use client["']/.test(s)) {
    s = '"use client";\n' + s;
    fs.writeFileSync(pf, s);
    console.log("✅ تمت إضافة use client إلى ProductForm.tsx");
  } else {
    console.log("ℹ️ use client موجود في ProductForm.tsx");
  }
}
