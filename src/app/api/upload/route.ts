import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    if (!files || files.length === 0) return NextResponse.json({ error: "No files" }, { status: 400 });
    const dir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const urls: string[] = [];
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const ext = path.extname(file.name || "") || ".jpg";
      const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
      fs.writeFileSync(path.join(dir, name), Buffer.from(bytes));
      urls.push(`/uploads/products/${name}`);
    }
    return NextResponse.json({ urls });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Upload failed" }, { status: 500 });
  }
}
