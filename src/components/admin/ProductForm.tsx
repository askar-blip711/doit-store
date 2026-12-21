"use client";

import { useRef, useState, useTransition } from "react";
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
  const [v, setV] = useState<ProductFormValues>(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const imagesRef = useRef<HTMLTextAreaElement | null>(null);

  const update = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => {
    setV((prev) => ({ ...prev, [k]: val }));
    if (fieldErrors[k as string]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[k as string];
        return next;
      });
    }
  };

  const validateAll = (all: ProductFormValues): Record<string, string> => {
    const errs: Record<string, string> = {};
    const s = (x: string) => String(x ?? "").trim();

    if (!s(all.titleAr)) errs.titleAr = "اسم المنتج بالعربية مطلوب";
    if (!s(all.titleEn)) errs.titleEn = "اسم المنتج بالإنجليزية مطلوب";
    if (!s(all.slug)) errs.slug = "حقل Slug مطلوب";
    else if (!/^[a-z0-9-]+$/.test(s(all.slug)))
      errs.slug = "Slug: أحرف إنجليزية صغيرة وأرقام وشرطة فقط (a-z, 0-9, -)";

    if (s(all.descriptionAr).length < 3) errs.descriptionAr = "الوصف بالعربية مطلوب";
    if (s(all.descriptionEn).length < 3) errs.descriptionEn = "الوصف بالإنجليزية مطلوب";

    if (!all.priceUsd || Number(all.priceUsd) <= 0)
      errs.priceUsd = "أدخل سعراً صحيحاً أكبر من 0";

    if (all.compareAtUsd && Number(all.compareAtUsd) > 0) {
      if (Number(all.priceUsd) > 0 && Number(all.compareAtUsd) <= Number(all.priceUsd)) {
        errs.compareAtUsd = "سعر ما قبل الخصم يجب أن يكون أكبر من السعر الحالي";
      }
    }

    if (all.stock === "" || Number(all.stock) < 0) errs.stock = "أدخل كمية المخزون";
    if (!s(all.categoryId)) errs.categoryId = "اختر تصنيف المنتج";

    const imgLines = String(all.images ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
    if (imgLines.length === 0) errs.images = "أضف صورة واحدة على الأقل";

    return errs;
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const errs = validateAll(v);
    setFieldErrors(errs);

    if (Object.keys(errs).length > 0) {
      const firstKey = Object.keys(errs)[0];
      const el = document.getElementsByName(firstKey)[0] as HTMLElement | undefined;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    start(async () => {
      const res = await saveProductAction(v);
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(res.error === "invalid" ? "Please check the fields (slug: a-z, 0-9, -)." : tc("error"));
      }
    });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.urls && data.urls.length > 0) {
        const current = v.images.trim();
        const next = (current ? current + "\n" : "") + data.urls.join("\n");
        update("images", next);
        setUploadMsg("تم رفع الصور بنجاح");
      } else {
        setUploadMsg("فشل رفع الصور: " + (data.error || "خطأ"));
      }
    } catch {
      setUploadMsg("حدث خطأ أثناء الرفع");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const inputCls = (k: string) =>
    "input" + (fieldErrors[k] ? " !border-red-500 !ring-2 !ring-red-400" : "");

  const ErrorText = ({ k }: { k: string }) =>
    fieldErrors[k] ? (
      <p className="mt-1 text-xs font-semibold text-red-600">⚠ {fieldErrors[k]}</p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="card space-y-4 p-5">
      <div>
        <label className="label">{t("titleAr")}</label>
        <input
          name="titleAr"
          className={inputCls("titleAr")}
          value={v.titleAr}
          onChange={(e) => update("titleAr", e.target.value)}
        />
        <ErrorText k="titleAr" />
      </div>

      <div>
        <label className="label">{t("titleEn")}</label>
        <input
          name="titleEn"
          dir="ltr"
          className={inputCls("titleEn")}
          value={v.titleEn}
          onChange={(e) => update("titleEn", e.target.value)}
        />
        <ErrorText k="titleEn" />
      </div>

      <div className="sm:col-span-2">
        <label className="label">Slug</label>
        <input
          name="slug"
          dir="ltr"
          className={inputCls("slug")}
          placeholder="my-product"
          value={v.slug}
          onChange={(e) => update("slug", e.target.value)}
        />
        <ErrorText k="slug" />
      </div>

      <div>
        <label className="label">{t("descAr")}</label>
        <textarea
          name="descriptionAr"
          rows={3}
          className={inputCls("descriptionAr")}
          value={v.descriptionAr}
          onChange={(e) => update("descriptionAr", e.target.value)}
        />
        <ErrorText k="descriptionAr" />
      </div>

      <div>
        <label className="label">{t("descEn")}</label>
        <textarea
          name="descriptionEn"
          dir="ltr"
          rows={3}
          className={inputCls("descriptionEn")}
          value={v.descriptionEn}
          onChange={(e) => update("descriptionEn", e.target.value)}
        />
        <ErrorText k="descriptionEn" />
      </div>

      <div>
        <label className="label">{t("price")}</label>
        <input
          name="priceUsd"
          type="number"
          step="0.01"
          min="0"
          className={inputCls("priceUsd")}
          value={v.priceUsd}
          onChange={(e) => update("priceUsd", e.target.value)}
        />
        <ErrorText k="priceUsd" />
      </div>

      <div>
        <label className="label">{t("comparePrice")}</label>
        <input
          name="compareAtUsd"
          type="number"
          step="0.01"
          min="0"
          className={inputCls("compareAtUsd")}
          value={v.compareAtUsd}
          onChange={(e) => update("compareAtUsd", e.target.value)}
        />
        <ErrorText k="compareAtUsd" />
      </div>

      <div>
        <label className="label">{t("stock")}</label>
        <input
          name="stock"
          type="number"
          min="0"
          className={inputCls("stock")}
          value={v.stock}
          onChange={(e) => update("stock", e.target.value)}
        />
        <ErrorText k="stock" />
      </div>

      <div>
        <label className="label">Category</label>
        <select
          name="categoryId"
          className={inputCls("categoryId")}
          value={v.categoryId}
          onChange={(e) => update("categoryId", e.target.value)}
        >
          <option value="">--</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameAr} / {c.nameEn}
            </option>
          ))}
        </select>
        <ErrorText k="categoryId" />
      </div>

      <div className="sm:col-span-2 space-y-2">
        <label className="label">{t("images")}</label>
        <div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0a2a5e] px-4 py-2 text-sm font-bold text-white hover:opacity-90">
            <span>{uploading ? "جاري الرفع..." : "📷 اختر صور من جهازك"}</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
          </label>
          {uploadMsg && <span className="ms-3 text-xs text-slate-600">{uploadMsg}</span>}
        </div>
        <textarea
          ref={imagesRef}
          name="images"
          dir="ltr"
          rows={4}
          className={inputCls("images")}
          value={v.images}
          onChange={(e) => update("images", e.target.value)}
        />
        <ErrorText k="images" />
      </div>

      <div>
        <label className="label">{t("colors")}</label>
        <input
          name="colors"
          className={inputCls("colors")}
          value={v.colors}
          onChange={(e) => update("colors", e.target.value)}
        />
      </div>

      <div>
        <label className="label">{t("sizes")}</label>
        <input
          name="sizes"
          className={inputCls("sizes")}
          value={v.sizes}
          onChange={(e) => update("sizes", e.target.value)}
        />
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={v.isFeatured}
          onChange={(e) => update("isFeatured", e.target.checked)}
        />
        {t("featured")}
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={v.isActive}
          onChange={(e) => update("isActive", e.target.checked)}
        />
        {t("active")}
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={v.freeShipping}
          onChange={(e) => update("freeShipping", e.target.checked)}
        />
        Free shipping
      </label>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <button disabled={pending} className="btn-primary">
        {pending ? "..." : tc("save")}
      </button>
    </form>
  );
}
