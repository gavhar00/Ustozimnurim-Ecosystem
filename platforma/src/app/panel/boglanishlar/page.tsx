import type { Metadata } from "next";
import { BoglanishlarPaneli } from "@/components/ijtimoiy/boglanishlar-paneli";
import { profilTalabQil } from "@/lib/auth";
import { barchaOdamlar, boglanishRoyxatlari } from "@/lib/data/ijtimoiy";

export const metadata: Metadata = {
  title: "Bog‘lanishlar",
  robots: { index: false, follow: false },
};

export default async function BoglanishlarSahifasi() {
  const hisob = await profilTalabQil("/panel/boglanishlar");
  const [royxatlar, hamma] = await Promise.all([
    boglanishRoyxatlari(hisob.id),
    barchaOdamlar(hisob.id),
  ]);

  return (
    <>
      <header>
        <h1 className="text-2xl font-black leading-tight sm:text-3xl">
          Bog‘lanishlar
        </h1>
        <p className="mt-2 leading-relaxed text-fg-muted">
          Hamma odamlarni ko‘ring, qidiring, bog‘laning va so‘rovlarga javob bering.
        </p>
      </header>

      <BoglanishlarPaneli
        hamma={hamma}
        boglangan={royxatlar.boglangan}
        kelgan={royxatlar.kelgan}
        yuborilgan={royxatlar.yuborilgan}
      />
    </>
  );
}
