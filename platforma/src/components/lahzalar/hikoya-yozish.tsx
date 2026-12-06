"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Send, X } from "lucide-react";
import { hikoyaYarat } from "@/app/lahzalar/amallar";
import { RasmTanlagich, type YangiRasm } from "@/components/lenta/rasm-tanlagich";
import { Button } from "@/components/ui/button";
import { FormXabar } from "@/components/ui/form";
import { rasmlarniYukla } from "@/lib/lenta-rasm";
import { sozlarSoni } from "@/lib/lahza-turlari";

const MAKS_SOZ = 100;

/** Yangi Lahza (Stories) qo‘shish oynasi: natija faqat "Lahzalar" qatorida, 24 soat ko‘rinadi. */
export function HikoyaYozish({
  menId,
  yop,
  yaratildi,
}: {
  menId: string;
  yop: () => void;
  yaratildi: () => void;
}) {
  const [matn, setMatn] = useState("");
  const [rasm, setRasm] = useState<YangiRasm | null>(null);
  const [xato, setXato] = useState<string | null>(null);
  const [yuborilmoqda, setYuborilmoqda] = useState(false);
  const korinish = useRef<string | null>(null);

  useEffect(() => {
    const eski = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const bosildi = (e: KeyboardEvent) => e.key === "Escape" && !yuborilmoqda && yop();
    window.addEventListener("keydown", bosildi);
    return () => {
      document.body.style.overflow = eski;
      window.removeEventListener("keydown", bosildi);
      if (korinish.current) URL.revokeObjectURL(korinish.current);
    };
  }, [yop, yuborilmoqda]);

  function qosh(r: YangiRasm[]) {
    const birinchi = r[0];
    if (!birinchi) return;
    if (korinish.current) URL.revokeObjectURL(korinish.current);
    korinish.current = birinchi.korinish;
    r.slice(1).forEach((x) => URL.revokeObjectURL(x.korinish));
    setRasm(birinchi);
  }
  function olibTashla() {
    if (korinish.current) URL.revokeObjectURL(korinish.current);
    korinish.current = null;
    setRasm(null);
  }

  const sozlar = sozlarSoni(matn);
  const oshdi = sozlar > MAKS_SOZ;
  const bosh = matn.trim().length === 0 && !rasm;

  async function yuborish(e: React.FormEvent) {
    e.preventDefault();
    if (bosh || oshdi || yuborilmoqda) return;
    setXato(null);
    setYuborilmoqda(true);
    const yuk = await rasmlarniYukla(rasm ? [rasm.fayl] : [], menId);
    if (yuk.xato) {
      setXato(yuk.xato);
      setYuborilmoqda(false);
      return;
    }
    const natija = await hikoyaYarat({ matn, rasmlar: yuk.urllar });
    setYuborilmoqda(false);
    if (!natija.ok) return setXato(natija.xato);
    yaratildi();
    yop();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lahza qo‘shish"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !yuborilmoqda && yop()}
    >
      <form
        onSubmit={yuborish}
        className="surface-card max-h-[92dvh] w-full space-y-4 overflow-y-auto rounded-b-none p-4 sm:max-w-md sm:rounded-b-[inherit] sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black">Lahza qo‘shish</h2>
          <button
            type="button"
            onClick={yop}
            disabled={yuborilmoqda}
            aria-label="Yopish"
            className="inline-flex size-9 items-center justify-center rounded-full hover:bg-gold-400/10"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p className="text-xs text-fg-muted">
          Lahza faqat tepadagi “Lahzalar” qatorida 24 soat ko‘rinadi va lentaga post bo‘lib tushmaydi.
        </p>
        <label htmlFor="yangi-hikoya" className="sr-only">Lahza matni</label>
        <textarea
          id="yangi-hikoya"
          value={matn}
          onChange={(e) => setMatn(e.target.value)}
          rows={4}
          disabled={yuborilmoqda}
          placeholder="Qisqa matn (ixtiyoriy)…"
          className="w-full resize-none rounded-xl border border-border-subtle bg-ink-850/70 px-4 py-3 text-[0.95rem] text-fg placeholder:text-muted-soft focus:border-gold-400 focus:outline-none"
        />
        {rasm ? (
          <div className="relative overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={rasm.korinish} alt="Tanlangan rasm" className="max-h-64 w-full object-cover" />
            <button
              type="button"
              onClick={olibTashla}
              disabled={yuborilmoqda}
              aria-label="Rasmni olib tashlash"
              className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-black/60 text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <RasmTanlagich
            mavjud={[]}
            yangilar={[]}
            mavjudniOlibTashla={() => {}}
            yangiQosh={qosh}
            yanginiOlibTashla={() => {}}
            xatoBerish={setXato}
            bloklangan={yuborilmoqda}
          />
        )}
        {xato ? <FormXabar>{xato}</FormXabar> : null}
        <div className="flex items-center justify-between gap-3">
          <span className={oshdi ? "text-xs font-bold text-[#ffb3ad]" : "text-xs text-fg-muted"} aria-live="polite">
            {sozlar}/{MAKS_SOZ} so‘z
          </span>
          <Button type="submit" disabled={bosh || oshdi || yuborilmoqda}>
            {yuborilmoqda ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {yuborilmoqda ? "Joylanmoqda…" : "Lahzani joylash"}
          </Button>
        </div>
      </form>
    </div>
  );
}
