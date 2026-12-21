"use client";
import { useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { deleteProductAction } from "@/app/actions";

export default function DeleteProductButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      className="font-bold text-red-600 underline disabled:opacity-50"
      onClick={() => {
        if (!confirm("?")) return;
        start(async () => {
          await deleteProductAction(id);
          router.refresh();
        });
      }}
    >
      {label}
    </button>
  );
}
