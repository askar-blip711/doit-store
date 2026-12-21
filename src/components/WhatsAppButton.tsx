"use client";
import { MessageCircle } from "lucide-react";

const PHONE = "967776381893";
const MSG = encodeURIComponent("مرحباً، أريد الاستفسار عن منتج من متجر Doit");

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${PHONE}?text=${MSG}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      title="تواصل معنا عبر واتساب"
      className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl"
    >
      <MessageCircle size={28} />
    </a>
  );
}
