import fs from 'fs';
import path from 'path';

// 1) إنشاء مسار رفع الصور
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
    if (!files || files.length === 0) return NextResponse.json({ error: "No files" }, { status: 400 });
    const dir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const urls: string[] = [];
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const ext = path.extname(file.name || "") || ".jpg";
      const name = \`\${Date.now()}-\${crypto.randomBytes(4).toString("hex")}\${ext}\`;
      fs.writeFileSync(path.join(dir, name), Buffer.from(bytes));
      urls.push(\`/uploads/products/\${name}\`);
    }
    return NextResponse.json({ urls });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Upload failed" }, { status: 500 });
  }
}
`);

// 2) تعديل ProductForm.tsx
const formPath = 'src/components/admin/ProductForm.tsx';
let code = fs.readFileSync(formPath, 'utf8');

// إزالة أي زر قديم إذا كان موجوداً
code = code.replace(/<div data-image-uploader="true"[\s\S]*?<\/div>\s*<\/div>/g, '');

const regex = /<(textarea|Textarea)\b[\s\S]*?>/gi;
let matches = [];
let m;
while ((m = regex.exec(code)) !== null) {
  const start = m.index;
  const end = regex.lastIndex;
  const tag = m[0];
  const ctx = code.slice(Math.max(0, start - 350), start) + ' ' + code.slice(end, Math.min(code.length, end + 350));
  const score = /image|images|صور|روابط الصور|imageUrls|photos/i.test(ctx) ? 10 : 0;
  matches.push({ start, end, tag, score });
}

console.log('عدد حقول النصوص الموجودة:', matches.length);
matches.forEach((x, i) => console.log(`  #${i} score=${x.score} ->`, x.tag.replace(/\s+/g, ' ').slice(0, 90)));

let target = matches.find(x => x.score > 0);
if (!target && matches.length > 0) target = matches[matches.length - 1]; // آخر حقل نصي عادة هو روابط الصور

if (!target) {
  console.error('❌ لم أجد أي textarea في ProductForm.tsx');
  process.exit(1);
}

let tagWithAttr = target.tag;
if (!tagWithAttr.includes('data-image-textarea')) {
  tagWithAttr = tagWithAttr.replace(/(\/?>)$/, ' data-image-textarea="true"$1');
}

const uploader = `
<div data-image-uploader="true" className="mb-3 flex flex-col gap-2">
  <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-[#0a2a5e] px-4 py-2 text-sm font-bold text-white hover:opacity-90">
    <span>📷 اختر صور من جهازك (رفع تلقائي)</span>
    <input
      type="file"
      accept="image/*"
      multiple
      className="hidden"
      onChange={async (e: any) => {
        const files = Array.from(e.target.files || []) as File[];
        if (!files.length) return;
        const fd = new FormData();
        files.forEach((f) => fd.append("files", f));
        try {
          const res = await fetch("/api/upload", { method: "POST", body: fd });
          const data: any = await res.json();
          if (data.urls && data.urls.length) {
            const allTa = Array.from(document.querySelectorAll('textarea')) as HTMLTextAreaElement[];
            const ta = (document.querySelector('[data-image-textarea="true"]') as HTMLTextAreaElement | null) || allTa[allTa.length - 1];
            if (ta) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
              const next = (ta.value ? ta.value.trim() + "\\n" : "") + data.urls.join("\\n");
              setter?.call(ta, next);
              ta.dispatchEvent(new Event("input", { bubbles: true }));
              ta.dispatchEvent(new Event("change", { bubbles: true }));
            }
            const prev = document.getElementById("upload-preview-box");
            if (prev) {
              data.urls.forEach((u: string) => {
                const img = document.createElement("img");
                img.src = u;
                img.className = "h-16 w-16 rounded-lg border object-cover";
                prev.appendChild(img);
              });
            }
          } else {
            alert("فشل الرفع: " + (data.error || ""));
          }
        } catch {
          alert("حدث خطأ أثناء رفع الصورة");
        }
        e.target.value = "";
      }}
    />
  </label>
  <div id="upload-preview-box" className="flex flex-wrap gap-2"></div>
</div>
`;

code = code.slice(0, target.start) + uploader + '\n' + tagWithAttr + code.slice(target.end);
fs.writeFileSync(formPath, code);
console.log('✅ تم تعديل ProductForm.tsx بنجاح!');
