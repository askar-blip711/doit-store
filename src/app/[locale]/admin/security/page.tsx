import { setRequestLocale } from "next-intl/server";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage({
  params: paramsPromise,
}: {
  params: Promise<any>;
})  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const isAr = locale === "ar";
  return (
    <div className="space-y-4">
      <h1 className="section-title">
        {isAr ? "الأمان وكلمة المرور" : "Security & Password"}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {isAr
          ? "من هنا يمكنك تغيير كلمة مرور حساب الأدمن. يُنصح باستخدام كلمة مرور قوية (6 أحرف على الأقل) وعدم مشاركتها مع أحد."
          : "Change your admin account password here. Use a strong password (at least 6 characters)."}
      </p>
      <ChangePasswordForm />
    </div>
  );
}
