"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { saveProductAction } from "@/app/actions";

export type ProductFormValues = {
  id?: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  priceUsd: string;
  compareAtUsd: string;
  stock: string;
  categoryId: string;
  images: string;
  colors: string;
  sizes: string;
  freeShipping: boolean;
  isFeatured: boolean;
  isActive: boolean;
};

export default function ProductForm({
  initial,
  categories,
}: {
  initial: ProductFormValues;
  categories: { id: string; nameAr: string; nameEn: string }[];
}) {
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const bind = (k: keyof ProductFormValues) => ({
    value: v[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setV({ ...v, [k]: e.target.value }),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await saveProductAction(v);
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else setError(res.error === "invalid" ? "Please check the fields (slug: a-z, 0-9, -)." : tc("error"));
    });
  }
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
        const lines = String(all.images ?? "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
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


  return (
    <form
    noValidate
    onSubmitCapture={(e: any) => {
      const errs = validateAll(v);
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setError(null);
        const firstKey = Object.keys(errs)[0];
        const el = document.querySelector(`[name="${firstKey}"]`) as HTMLElement | null;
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
  >
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">{t("titleAr")}</label><input required className={fc("titleAr")} {...bind("titleAr")} } /><Err k="titleAr" /></div>
        <div><label className="label">{t("titleEn")}</label><input required  dir="ltr" className={fc("titleEn")} {...bind("titleEn")} } /><Err k="titleEn" /></div>
        <div className="sm:col-span-2"><label className="label">Slug</label><input required dir="ltr"  placeholder="my-product" className={fc("slug")} {...bind("slug")} } /><Err k="slug" /></div>
        <div><label className="label">{t("descAr")}</label><textarea rows={3} className="input" {...bind("descriptionAr")} /></div>
        <div><label className="label">{t("descEn")}</label><textarea rows={3} dir="ltr" className="input" {...bind("descriptionEn")} /></div>
        <div><label className="label">{t("price")}</label><input required type="number" step="0.01" min="0" className={fc("priceUsd")} {...bind("priceUsd")} } /><Err k="priceUsd" /></div>
        <div><label className="label">{t("comparePrice")}</label><input type="number" step="0.01" min="0" className={fc("compareAtUsd")} {...bind("compareAtUsd")} } /><Err k="compareAtUsd" /></div>
        <div><label className="label">{t("stock")}</label><input required type="number" min="0" className={fc("stock")} {...bind("stock")} } /><Err k="stock" /></div>
        <div>
          <label className="label">Category</label>
          <select required className={fc("categoryId")} {...bind("categoryId")} }>
            <option value="" />
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameAr} / {c.nameEn}</option>
            ))}
          </select><Err k="categoryId" />
        </div>
        <div className="sm:col-span-2"><label className="label">{t("images")}</label>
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
              const next = (ta.value ? ta.value.trim() + "\n" : "") + data.urls.join("\n");
              setter?.call(ta, next);
              ta.dispatchEvent(new Event("input", { bubbles: true }));
              ta.dispatchEvent(new Event("change", { bubbles: true }));
              setFieldErrors((prev) => { const n = { ...prev }; delete n.images; return n; });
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

<textarea rows={4} dir="ltr" className="input" {...bind("images")}  data-image-textarea="true"/></div>
        <div><label className="label">{t("colors")}</label><input  className={fc("colors")} {...bind("colors")} } /><Err k="colors" /></div>
        <div><label className="label">{t("sizes")}</label><input  className={fc("sizes")} {...bind("sizes")} } /><Err k="sizes" /></div>
      </div>

      <div className="flex flex-wrap gap-5 text-sm font-semibold text-navy">
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.isFeatured} onChange={(e) => setV({ ...v, isFeatured: e.target.checked })} /> {t("featured")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.isActive} onChange={(e) => setV({ ...v, isActive: e.target.checked })} /> {t("active")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.freeShipping} onChange={(e) => setV({ ...v, freeShipping: e.target.checked })} /> Free shipping</label>
      </div>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <button className="btn-primary" disabled={pending}>{pending ? "…" : t("save")}</button>
    </form>
  );
}
