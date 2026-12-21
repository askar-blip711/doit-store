import fs from 'fs';
import path from 'path';

// 1. إنشاء مسار رفع الصور
const apiDir = 'src/app/api/upload';
fs.mkdirSync(apiDir, { recursive: true });
fs.writeFileSync(path.join(apiDir, 'route.ts'), `import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files" }, { status: 400 });
    }
    const dir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const urls: string[] = [];
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = path.extname(file.name || "") || ".jpg";
      const name = \`\${Date.now()}-\${crypto.randomBytes(4).toString("hex")}\${ext}\`;
      fs.writeFileSync(path.join(dir, name), buffer);
      urls.push(\`/uploads/products/\${name}\`);
    }
    return NextResponse.json({ urls });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Upload failed" }, { status: 500 });
  }
}
`);

// 2. تعديل نموذج المنتج لإضافة زر الرفع
const formPath = 'src/components/admin/ProductForm.tsx';
let code = fs.readFileSync(formPath, 'utf8');

if (!code.includes('product-images-input')) {
  const taRegex = /<textarea[^>]*>/gi;
  let match;
  let target = null;
  const allMatches = [];
  while ((match = taRegex.exec(code)) !== null) {
    allMatches.push({ index: match.index, full: match[0] });
    if (/image/i.test(match[0])) target = match;
  }
  if (!target && allMatches.length >= 3) {
    target = { index: allMatches[2].index, full: allMatches[2].full };
  }
  if (!target && allMatches.length > 0) {
    target = { index: allMatches[allMatches.length - 1].index, full: allMatches[allMatches.length - 1].full };
  }

  if (target) {
    const withId = target.full.includes('id=')
      ? target.full.replace(/id="[^"]*"/, 'id="product-images-input"')
      : target.full.replace('<textarea', '<textarea id="product-images-input"');

    const uploadBox = `
        <div className="mb-3 space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white hover:opacity-90">
            <span>📷 اختر صور من جهازك (رفع تلقائي)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                const files = Array.from(e.target.files || []);
                if (!files.length) return;
                const fd = new FormData();
                files.forEach((f) => fd.append("files", f));
                try {
                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                  const data = await res.json();
                  if (data.urls && data.urls.length) {
                    const ta = document.getElementById("product-images-input") as HTMLTextAreaElement;
                    if (ta) {
                      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
                      const next = (ta.value ? ta.value.trim() + "\\n" : "") + data.urls.join("\\n");
                      setter?.call(ta, next);
                      ta.dispatchEvent(new Event("input", { bubbles: true }));
                      ta.dispatchEvent(new Event("change", { bubbles: true }));
                    }
                    const prev = document.getElementById("upload-preview");
                    if (prev) {
                      data.urls.forEach((u: string) => {
                        const img = document.createElement("img");
                        img.src = u;
                        img.className = "h-16 w-16 rounded-lg border object-cover";
                        prev.appendChild(img);
                      });
                    }
                  } else {
                    alert("فشل الرفع: " + (data.error || "خطأ غير معروف"));
                  }
                } catch (err) {
                  alert("حدث خطأ أثناء رفع الصورة");
                }
                e.target.value = "";
              }}
            />
          </label>
          <div id="upload-preview" className="flex flex-wrap gap-2"></div>
        </div>
    `;

    code = code.slice(0, target.index) + uploadBox + '\n' + withId + code.slice(target.index + target.full.length);
    fs.writeFileSync(formPath, code);
    console.log('✅ تم إضافة زر رفع الصور بنجاح!');
  } else {
    console.error('❌ لم يتم العثور على حقل الصور');
  }
} else {
  console.log('✅ زر رفع الصور موجود مسبقاً');
}
