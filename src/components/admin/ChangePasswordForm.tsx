"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { Eye, EyeOff, KeyRound, CheckCircle2 } from "lucide-react";
import { changeAdminPasswordAction } from "@/app/security-actions";

export default function ChangePasswordForm() {
  const locale = useLocale();
  const isAr = locale === "ar";

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [pending, start] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function clearFieldError(k: string) {
    if (fieldErrors[k]) {
      setFieldErrors((prev) => {
        const n = { ...prev };
        delete n[k];
        return n;
      });
    }
    if (serverError) setServerError(null);
    if (success) setSuccess(false);
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!currentPassword.trim()) {
      errs.currentPassword = isAr ? "أدخل كلمة المرور الحالية" : "Enter current password";
    }
    if (!newPassword.trim()) {
      errs.newPassword = isAr ? "أدخل كلمة المرور الجديدة" : "Enter new password";
    } else if (newPassword.length < 6) {
      errs.newPassword = isAr ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل" : "Password must be at least 6 characters";
    }
    if (!confirmPassword.trim()) {
      errs.confirmPassword = isAr ? "أعد كتابة كلمة المرور الجديدة" : "Confirm new password";
    } else if (newPassword !== confirmPassword) {
      errs.confirmPassword = isAr ? "كلمتا المرور غير متطابقتين" : "Passwords do not match";
    }
    return errs;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccess(false);
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    start(async () => {
      const res = await changeAdminPasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (res.ok) {
        setSuccess(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setFieldErrors({});
      } else {
        const map: Record<string, string> = {
          forbidden: isAr ? "غير مصرح لك بهذا الإجراء" : "Not authorized",
          short: isAr ? "كلمة المرور الجديدة قصيرة جداً (6 أحرف على الأقل)" : "New password too short",
          mismatch: isAr ? "كلمتا المرور غير متطابقتين" : "Passwords do not match",
          wrong_current: isAr ? "كلمة المرور الحالية غير صحيحة" : "Current password is incorrect",
          not_found: isAr ? "لم يتم العثور على حساب الأدمن" : "Admin account not found",
          missing: isAr ? "يرجى تعبئة جميع الحقول" : "Please fill all fields",
        };
        if (res.error === "wrong_current") {
          setFieldErrors({ currentPassword: map.wrong_current });
        } else {
          setServerError(map[res.error] || res.error);
        }
      }
    });
  }

  const inputCls = (k: string) =>
    "input pe-10" + (fieldErrors[k] ? " !border-red-500 !ring-2 !ring-red-400" : "");

  return (
    <form onSubmit={onSubmit} noValidate className="card max-w-xl space-y-4 p-6">
      <div className="flex items-center gap-2 text-navy dark:text-amber-300">
        <KeyRound size={20} />
        <span className="font-bold">
          {isAr ? "تغيير كلمة مرور الأدمن" : "Change Admin Password"}
        </span>
      </div>

      {/* كلمة المرور الحالية */}
      <div>
        <label className="label">{isAr ? "كلمة المرور الحالية" : "Current password"}</label>
        <div className="relative">
          <input
            type={showCurrent ? "text" : "password"}
            dir="ltr"
            className={inputCls("currentPassword")}
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              clearFieldError("currentPassword");
            }}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowCurrent((v) => !v)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label="toggle"
          >
            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {fieldErrors.currentPassword && (
          <p className="mt-1 text-xs font-semibold text-red-600">⚠ {fieldErrors.currentPassword}</p>
        )}
      </div>

      {/* كلمة المرور الجديدة */}
      <div>
        <label className="label">{isAr ? "كلمة المرور الجديدة" : "New password"}</label>
        <div className="relative">
          <input
            type={showNew ? "text" : "password"}
            dir="ltr"
            className={inputCls("newPassword")}
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              clearFieldError("newPassword");
            }}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label="toggle"
          >
            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {fieldErrors.newPassword && (
          <p className="mt-1 text-xs font-semibold text-red-600">⚠ {fieldErrors.newPassword}</p>
        )}
      </div>

      {/* تأكيد كلمة المرور الجديدة */}
      <div>
        <label className="label">{isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"}</label>
        <div className="relative">
          <input
            type={showConfirm ? "text" : "password"}
            dir="ltr"
            className={inputCls("confirmPassword")}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label="toggle"
          >
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {fieldErrors.confirmPassword && (
          <p className="mt-1 text-xs font-semibold text-red-600">⚠ {fieldErrors.confirmPassword}</p>
        )}
      </div>

      {serverError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
          ⚠ {serverError}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 size={18} />
          <span>{isAr ? "تم تغيير كلمة المرور بنجاح ✅" : "Password changed successfully ✅"}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full sm:w-auto"
      >
        {pending
          ? isAr ? "جاري الحفظ..." : "Saving..."
          : isAr ? "حفظ كلمة المرور الجديدة" : "Save new password"}
      </button>
    </form>
  );
}
