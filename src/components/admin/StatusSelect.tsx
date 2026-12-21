"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { updateOrderStatusAction, updateServiceStatusAction } from "@/app/actions";

const ORDER = ["NEW", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED", "RETURNED"];
const SERVICE = ["NEW", "REVIEW", "IN_PROGRESS", "DONE", "CANCELLED"];

export default function StatusSelect({
  kind,
  id,
  value,
}: {
  kind: "order" | "service";
  id: string;
  value: string;
}) {
  const t = useTranslations("status");
  const router = useRouter();
  const [pending, start] = useTransition();
  const options = kind === "order" ? ORDER : SERVICE;

  return (
    <select
      value={value}
      disabled={pending}
      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-navy"
      onChange={(e) =>
        start(async () => {
          if (kind === "order") await updateOrderStatusAction(id, e.target.value);
          else await updateServiceStatusAction(id, e.target.value);
          router.refresh();
        })
      }
    >
      {options.map((s) => (
        <option key={s} value={s}>
          {s === "CANCELLED" && kind === "service" ? t("CANCELLED") : t(s)}
        </option>
      ))}
    </select>
  );
}
