import fs from 'fs';

const formPath = 'src/components/admin/ProductForm.tsx';
let code = fs.readFileSync(formPath, 'utf8');

// 1) إزالة أي رسائل خطأ قديمة تحت الحقول لتجنب التكرار
code = code.replace(/\{fieldErrors\.\w+\s*&&\s*<p[^>]*>[\s\S]*?<\/p>\}/g, '');

// 2) التأكد من وجود state للأخطاء
if (!code.includes('fieldErrors')) {
  code = code.replace(
    /(const \[error, setError\] = useState<string \| null>\(null\);)/,
    '$1\n  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});'
  );
}

// 3) إضافة دوال التحقق والتحكم قبل return
if (!code.includes('validateAll =')) {
  const helpers = `
  const validateField = (k: string, val: any, all: any): string => {
    const s = (x: any) => String(x ?? "").trim();
    switch (k) {
      case "titleAr": return s(val) ? "" : "اسم المنتج بالعربية مطلوب";
      case "titleEn": return s(val) ? "" : "اسم المنتج بالإنجليزية مطلوب";
      case "slug": {
        const vSlug = s(val);
        if (!vSlug) return "حقل Slug مطلوب";
        return /^[a-z0-9-]+$/.test(vSlug) ? "" : "Slug: أحرف إنجليزية صغيرة وأرقام وشرطة فقط (a-z, 0-9, -)";
      }
      case "descriptionAr": return s(val).length >= 3 ? "" : "الوصف بالعربية مطلوب (3 أحرف على الأقل)";
      case "descriptionEn": return s(val).length >= 3 ? "" : "الوصف بالإنجليزية مطلوب (3 أحرف على الأقل)";
      case "priceUsd": return val !== "" && val !== null && Number(val) > 0 ? "" : "أدخل سعراً صحيحاً أكبر من 0";
      case "compareAtUsd": {
        if (val === "" || val === null || val === undefined) return "";
        const n = Number(val);
        if (isNaN(n) || n <= 0) return "أدخل رقماً صحيحاً لسعر ما قبل الخصم";
        if (Number(all.priceUsd) > 0 && n <= Number(all.priceUsd)) return "سعر قبل الخصم يجب أن يكون أكبر من السعر الحالي";
        return "";
      }
      case "stock": return val !== "" && val !== null && Number(val) >= 0 ? "" : "أدخل كمية المخزون (0 أو أكثر)";
      case "categoryId": return s(val) ? "" : "اختر تصنيف المنتج";
      case "images": {
        const lines = String(all.images ?? "").split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
        return lines.length > 0 ? "" : "أضف صورة واحدة على الأقل (ارفع صورة من جهازك أو الصق رابطاً)";
      }
      case "colors": return s(val) ? "" : "أدخل الألوان (مفصولة بفاصلة) أو اكتب: متعدد";
      case "sizes": return s(val) ? "" : "أدخل المقاسات (مفصولة بفاصلة) أو اكتب: مقاس واحد";
      default: return "";
    }
  };
  const validateAll = (all: any): Record<string, string> => {
    const errs: Record<string, string> = {};
    ["titleAr","titleEn","slug","descriptionAr","descriptionEn","priceUsd","compareAtUsd","stock","categoryId","images","colors","sizes"].forEach((k) => {
      const msg = validateField(k, all[k], all);
      if (msg) errs[k] = msg;
    });
    return errs;
  };
  const fc = (k: string, base = "input") =>
    base + (fieldErrors[k] ? " !border-red-500 !ring-2 !ring-red-400 bg-red-50/40 dark:bg-red-950/30" : "");
  const Err = ({ k }: { k: string }) =>
    fieldErrors[k] ? (
      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
        ⚠ {fieldErrors[k]}
      </p>
    ) : null;
`;
  code = code.replace(/(\n\s*return\s*\()/, helpers + '$1');
}

// 4) استبدال وسم form بتحقق شامل لكل الحقول
code = code.replace(
  /<form[\s\S]*?onSubmit=\{submit\}[\s\S]*?>/,
  `<form
    noValidate
    onSubmitCapture={(e: any) => {
      const errs = validateAll(v);
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setError(null);
        const firstKey = Object.keys(errs)[0];
        const el = document.querySelector(\`[name="\${firstKey}"]\`) as HTMLElement | null;
        if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }}
    onChangeCapture={(e: any) => {
      const k = e.target?.name;
      if (k && Object.keys(fieldErrors).length > 0) {
        const nextV = { ...v, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value };
        const msg = validateField(k, nextV[k], nextV);
        setFieldErrors((prev) => {
          const n = { ...prev };
          if (msg) n[k] = msg; else delete n[k];
          return n;
        });
      }
    }}
    onSubmit={submit}
    className="card space-y-4 p-5"
  >`
);

// 5) تعديل كل الحقول (input / textarea / select) لتطبيق الإطار الأحمر والرسالة
function patchField(src, field) {
  // Textarea
  const taRe = new RegExp(`<textarea([^>]*?)\\{\\s*\\.\\.\\.bind\\("${field}"\\)\\s*([^>]*?)>([\\s\\S]*?)<\\/textarea>`, 'g');
  src = src.replace(taRe, (m, pre, post, inner) => {
    const cleanPre = pre.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    const cleanPost = post.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    return `<textarea ${cleanPre} className={fc("${field}")} {...bind("${field}")} ${cleanPost}>${inner}</textarea><Err k="${field}" />`;
  });

  // Input
  const inRe = new RegExp(`<input([^>]*?)\\{\\s*\\.\\.\\.bind\\("${field}"\\)\\s*([^>]*?)\\/?>`, 'g');
  src = src.replace(inRe, (m, pre, post) => {
    const cleanPre = pre.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    const cleanPost = post.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    return `<input ${cleanPre} className={fc("${field}")} {...bind("${field}")} ${cleanPost} /><Err k="${field}" />`;
  });

  // Select
  const selRe = new RegExp(`<select([^>]*?)\\{\\s*\\.\\.\\.bind\\("${field}"\\)\\s*([^>]*?)>([\\s\\S]*?)<\\/select>`, 'g');
  src = src.replace(selRe, (m, pre, post, inner) => {
    const cleanPre = pre.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    const cleanPost = post.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    return `<select ${cleanPre} className={fc("${field}")} {...bind("${field}")} ${cleanPost}>${inner}</select><Err k="${field}" />`;
  });

  return src;
}

// معالجة صور المنتج التي تُستخدم فيها data-image-textarea
code = code.replace(
  /<textarea([^>]*?)data-image-textarea="true"([^>]*?)>([\s\S]*?)<\/textarea>/,
  (m, pre, post, inner) => {
    const cleanPre = pre.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').replace(/\.\.\.bind\("images"\)/g, '').trim();
    const cleanPost = post.replace(/className=("([^"]*)"|\{[\s\S]*?\})/g, '').trim();
    return `<textarea ${cleanPre} className={fc("images")} {...bind("images")} data-image-textarea="true" ${cleanPost}>${inner}</textarea><Err k="images" />`;
  }
);

["titleAr","titleEn","slug","descriptionAr","descriptionEn","priceUsd","compareAtUsd","stock","categoryId","colors","sizes"].forEach((f) => {
  code = patchField(code, f);
});

// 6) عند رفع صورة بنجاح، إزالة خطأ الصور
code = code.replace(
  /(ta\.dispatchEvent\(new Event\("change", \{ bubbles: true \}\)\);)/,
  `$1\n              setFieldErrors((prev) => { const n = { ...prev }; delete n.images; return n; });`
);

fs.writeFileSync(formPath, code);
console.log('✅ تم تفعيل التحقق ورسائل الخطأ تحت جميع الحقول في ProductForm.tsx');
