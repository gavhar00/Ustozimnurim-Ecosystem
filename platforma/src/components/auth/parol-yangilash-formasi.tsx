"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FormXabar, Label } from "@/components/ui/form";
import { ParolMaydoni } from "@/components/ui/parol-maydoni";
import { supabaseBrauzer } from "@/lib/supabase/client";

export function ParolYangilashFormasi() {
  const router = useRouter();
  const [parol, setParol] = useState("");
  const [takror, setTakror] = useState("");
  const [yuborilmoqda, setYuborilmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [tayyor, setTayyor] = useState(false);
  // "tekshirilmoqda" — havola/sessiya tekshirilyapti; "yaroqsiz" — havola eskirgan yoki sessiya yo‘q.
  const [holat, setHolat] = useState<"tekshirilmoqda" | "tayyor" | "yaroqsiz">("tekshirilmoqda");
  const supabase = supabaseBrauzer();

  useEffect(() => {
    if (!supabase) return;
    let bekor = false;
    (async () => {
      // Admin yuborgan havola: tokenlar manzilning # qismida keladi (boshqa qurilmada ham ishlaydi).
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const kirish = hash.get("access_token");
      const yangilash = hash.get("refresh_token");
      if (kirish && yangilash) {
        const { error } = await supabase.auth.setSession({ access_token: kirish, refresh_token: yangilash });
        window.history.replaceState(null, "", window.location.pathname);
        if (!bekor) setHolat(error ? "yaroqsiz" : "tayyor");
        return;
      }
      const { data } = await supabase.auth.getUser();
      if (!bekor) setHolat(data.user ? "tayyor" : "yaroqsiz");
    })();
    return () => {
      bekor = true;
    };
  }, [supabase]);

  async function saqla(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    if (parol.length < 6) return setXato("Parol kamida 6 ta belgidan iborat bo‘lishi kerak.");
    if (parol !== takror) return setXato("Ikkala parol bir xil emas.");

    setYuborilmoqda(true);
    setXato(null);
    const { error } = await supabase.auth.updateUser({ password: parol });
    if (error) {
      setXato(
        /same|different/i.test(error.message)
          ? "Yangi parol eskisidan farq qilishi kerak."
          : "Parolni yangilab bo‘lmadi. Havola eskirgan bo‘lishi mumkin — yangisini so‘rang.",
      );
      setYuborilmoqda(false);
      return;
    }
    setTayyor(true);
    setTimeout(() => {
      router.replace("/lenta");
      router.refresh();
    }, 1200);
  }

  if (!supabase) {
    return <FormXabar turi="ogohlantirish">Hisob tizimi hali ulanmagan.</FormXabar>;
  }
  if (tayyor) {
    return <FormXabar turi="muvaffaqiyat">Parol yangilandi. Platformaga o‘tkazilmoqdasiz…</FormXabar>;
  }
  if (holat === "tekshirilmoqda") {
    return <p className="text-sm text-fg-muted">Havola tekshirilmoqda…</p>;
  }
  if (holat === "yaroqsiz") {
    return (
      <div className="space-y-4">
        <FormXabar>Havola eskirgan yoki allaqachon ishlatilgan. Yangi havola so‘rang.</FormXabar>
        <Link href="/parolni-tiklash" className="font-bold text-gold-300 hover:text-gold-200">
          Yangi havola so‘rash
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={saqla} className="space-y-5">
      {xato ? <FormXabar>{xato}</FormXabar> : null}
      <div>
        <Label htmlFor="yangi-parol">Yangi parol</Label>
        <ParolMaydoni
          id="yangi-parol"
          autoComplete="new-password"
          required
          minLength={6}
          value={parol}
          onChange={(e) => setParol(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="parol-takror">Parolni takrorlang</Label>
        <ParolMaydoni
          id="parol-takror"
          nom="Parolni takrorlash"
          autoComplete="new-password"
          required
          minLength={6}
          value={takror}
          onChange={(e) => setTakror(e.target.value)}
        />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={yuborilmoqda}>
        {yuborilmoqda ? "Saqlanmoqda…" : "Parolni saqlash"}
      </Button>
    </form>
  );
}
