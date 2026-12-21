export const SERVICE_SLUGS = ["education", "trading", "logistics", "marketing"] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export const SERVICE_TYPE: Record<ServiceSlug, "EDUCATION" | "TRADING" | "LOGISTICS" | "MARKETING"> = {
  education: "EDUCATION",
  trading: "TRADING",
  logistics: "LOGISTICS",
  marketing: "MARKETING",
};

type Copy = { ar: string[]; en: string[] };

export const SERVICE_FEATURES: Record<ServiceSlug, Copy> = {
  education: {
    ar: ["قبولات جامعية في أفضل الجامعات الصينية", "مساعدة في طلبات التأشيرة الدراسية", "فحص وترجمة المستندات", "متابعة ما بعد الوصول والسكن"],
    en: ["Admissions to top Chinese universities", "Study visa application support", "Document review and translation", "Post-arrival and housing follow-up"],
  },
  trading: {
    ar: ["طلبات شراء من الصين (أي منتج)", "RFQ وعروض أسعار من عدة موردين", "فحص جودة قبل الشحن", "استيراد بالجملة وتفاوض على الأسعار"],
    en: ["Purchase orders from China (any product)", "RFQ with quotes from several suppliers", "Pre-shipment quality inspection", "Wholesale import and price negotiation"],
  },
  logistics: {
    ar: ["شحن جوي وبحري", "تجميع الطرود Consolidation", "تتبع الشحنات", "تخليص وتوصيل لباب العميل"],
    en: ["Air and sea freight", "Parcel consolidation", "Shipment tracking", "Clearance and door-to-door delivery"],
  },
  marketing: {
    ar: ["تصميم هوية بصرية وشعار", "تصميم إعلانات وصور منتجات", "إدارة حملات التواصل الاجتماعي", "تسويق منتجاتك داخل المنصة"],
    en: ["Brand identity and logo design", "Ad and product imagery design", "Social media campaign management", "Promote your products on our platform"],
  },
};
