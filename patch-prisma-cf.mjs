import fs from "fs";

// 1) إضافة driverAdapters إلى prisma/schema.prisma
let schema = fs.readFileSync("prisma/schema.prisma", "utf8");
if (!/driverAdapters/.test(schema)) {
  if (/generator\s+client\s*\{[\s\S]*?\}/.test(schema)) {
    schema = schema.replace(/(generator\s+client\s*\{[\s\S]*?)\}/, (m, body) => {
      if (/previewFeatures/.test(body)) {
        return body.replace(/previewFeatures\s*=\s*\[([^\]]*)\]/, `previewFeatures = [$1, "driverAdapters"]`) + "}";
      }
      return body + `  previewFeatures = ["driverAdapters"]\n}`;
    });
  } else {
    schema = `generator client {\n  provider        = "prisma-client-js"\n  previewFeatures = ["driverAdapters"]\n}\n\n` + schema;
  }
  fs.writeFileSync("prisma/schema.prisma", schema);
  console.log("✅ تم تفعيل driverAdapters في prisma/schema.prisma");
} else {
  console.log("ℹ️ driverAdapters موجود مسبقاً");
}

// 2) تحديث src/lib/db.ts لاستخدام PrismaNeon
fs.writeFileSync("src/lib/db.ts", `import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool } from "@neondatabase/serverless";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  const pool = new Pool({ connectionString });
  const adapter = new PrismaNeon(pool);
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
`);
console.log("✅ تم تحديث src/lib/db.ts لاستخدام PrismaNeon");
