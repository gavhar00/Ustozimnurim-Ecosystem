import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { KursJarayoni } from "@/components/panel/kurs-jarayoni";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PaydoElement, PaydoRoyxat } from "@/components/ui/harakat";
import { profilTalabQil } from "@/lib/auth";
import { kurslarRoyxati } from "@/lib/data/kurslar";
import { yozilganKurslar } from "@/lib/data/panel";

export const metadata: Metadata = {
  title: "Mening kurslarim",
  robots: { index: false, follow: false },
};

export default async function KurslarimSahifasi() {
  const profil = await profilTalabQil("/panel/kurslarim");
  const [yozilgan, hammasi] = await Promise.all([yozilganKurslar(profil.id), kurslarRoyxati()]);
  // O‘qiyotganlar (tugatilmagan) tepada, tugatilganlar keyin.
  const tugadi = (k: (typeof yozilgan)[number]) => k.darslar_soni > 0 && k.tugatilgan_darslar >= k.darslar_soni;
  const kurslar = [...yozilgan].sort((a, b) => Number(tugadi(a)) - Number(tugadi(b)));
  const yozilganIdlar = new Set(yozilgan.map((k) => k.id));
  const boshqalar = hammasi.filter((k) => !yozilganIdlar.has(k.id));

  return (
    <>
      <header>
        <h1 className="text-2xl font-black leading-tight sm:text-3xl">
          Mening kurslarim
        </h1>
        <p className="mt-2 leading-relaxed text-fg-muted">
          {kurslar.length > 0
            ? `${kurslar.length} ta kursni o‘qiyapsiz.`
            : "Yozilgan kurslaringiz shu yerda ko‘rinadi."}
        </p>
      </header>

      <section aria-labelledby="oqiyotganlar" className="mt-7">
        <h2 id="oqiyotganlar" className="mb-4 text-lg font-black">O‘qiyotganlarim</h2>
        {kurslar.length === 0 ? (
          <EmptyState
            ikona={<BookOpen className="size-7" aria-hidden="true" />}
            sarlavha="Hali o‘qiyotgan kursingiz yo‘q"
            izoh="Pastdagi kurslardan birini tanlab, «Boshlash» tugmasini bosing."
          />
        ) : (
          <PaydoRoyxat as="ul" className="grid gap-4 sm:grid-cols-2">
            {kurslar.map((kurs) => (
              <KursJarayoni key={kurs.id} kurs={kurs} />
            ))}
          </PaydoRoyxat>
        )}
      </section>

      <section aria-labelledby="boshqa-kurslar" className="mt-10">
        <h2 id="boshqa-kurslar" className="mb-4 text-lg font-black">Boshqa kurslar</h2>
        {boshqalar.length === 0 ? (
          <p className="text-sm text-fg-muted">
            {hammasi.length === 0 ? "Hozircha kurslar yo‘q." : "Barcha kurslarga yozilgansiz."}
          </p>
        ) : (
          <PaydoRoyxat as="ul" className="grid gap-4 sm:grid-cols-2">
            {boshqalar.map((kurs) => (
              <PaydoElement key={kurs.id} as="li" className="h-full">
                <div className="flex h-full flex-col rounded-card border border-border-subtle bg-bg-card p-5">
                  <h3 className="text-base font-extrabold text-fg">{kurs.nom}</h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-fg-muted">{kurs.qisqa_tavsif}</p>
                  <p className="mt-3 text-xs font-semibold text-fg-muted">{kurs.darslar_soni} ta dars</p>
                  <ButtonLink href={`/kurslar/${kurs.slug}`} size="sm" className="mt-4 self-start">
                    Boshlash
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </PaydoElement>
            ))}
          </PaydoRoyxat>
        )}
      </section>
    </>
  );
}
