"use client";

import { useState, useTransition } from "react";
import { KeyRound } from "lucide-react";
import { parolHavolasiniYubor } from "@/app/admin/amallar";

/** Foydalanuvchiga parol tiklash havolasini yuboradi. Parolning o‘zi hech qachon ko‘rinmaydi. */
export function ParolHavolasiTugmasi({ email }: { email: string | null }) {
  const [xabar, setXabar] = useState<{ matn: string; xato: boolean } | null>(null);
  const [kutilmoqda, startTransition] = useTransition();

  if (!email) return null;

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={kutilmoqda}
        onClick={() => {
          setXabar(null);
          startTransition(async () => {
            const n = await parolHavolasiniYubor(email);
            setXabar(n.xato ? { matn: n.xato, xato: true } : { matn: n.muvaffaqiyat ?? "Yuborildi.", xato: false });
          });
        }}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle px-3 text-xs font-bold text-fg-muted transition-colors hover:border-border-strong hover:text-gold-300 disabled:opacity-60"
      >
        <KeyRound className="size-3.5" aria-hidden="true" />
        {kutilmoqda ? "Yuborilmoqda…" : "Parol tiklash havolasi"}
      </button>
      {xabar ? (
        <p role="status" className={xabar.xato ? "text-xs font-bold text-red-400" : "max-w-56 text-right text-xs font-bold text-gold-300"}>
          {xabar.matn}
        </p>
      ) : null}
    </div>
  );
}
