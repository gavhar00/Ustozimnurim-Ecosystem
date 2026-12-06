import type { Metadata } from "next";
import Link from "next/link";
import { Images } from "lucide-react";
import { LahzalarRoyxati } from "@/components/lahzalar/lahzalar-royxati";
import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/primitives";
import { joriyProfil } from "@/lib/auth";
import { lahzalarLentasi } from "@/lib/data/lahzalar-lenta";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Lahzalar",
  description:
    "UstozimNurim hamjamiyatining ochiq lentasi: fikrlar, hikoyalar va rasmlar. Yozish uchun hech kimning tasdig‘i kerak emas.",
};

type Props = { searchParams: Promise<{ tadbir?: string }> };

export default async function LahzalarSahifasi({ searchParams }: Props) {
  const { tadbir } = await searchParams;
  const [profil, supabase] = await Promise.all([joriyProfil(), supabaseServer()]);
  const faqatYozish = !!profil && profil.toldirilgan && !tadbir;
  // Kirgan a’zoga boshqalar lahzalari ko‘rsatilmaydi — faqat yozish maydoni.
  const natija = faqatYozish
    ? { lahzalar: [], davomi: null, xato: false }
    : await lahzalarLentasi(profil?.id ?? null, null, tadbir ?? null);

  return (
    <>
      <PageHeader
        yorliq="Lahzalar"
        yorliqIkona={<Images className="size-4" />}
        sarlavha={faqatYozish ? "Yangi" : "Hamjamiyatimizdan"}
        oltinQism={faqatYozish ? "lahza joylash" : "ochiq lahzalar"}
        tavsif={
          faqatYozish
            ? "Fikr, hikoya yoki rasmingizni ulashing — tasdiqsiz, darhol bosh sahifada ko‘rinadi."
            : "Hamma ko‘ra oladi. Kirgan har bir a’zo 5000 so‘zgacha matn va rasm joylashi, yoqtirishi, izoh qoldirishi va repost qilishi mumkin — hech qanday tasdiqsiz."
        }
      />
      <Container className="max-w-2xl pb-16">
        {tadbir ? (
          <p className="mb-5 text-sm">
            <Link href="/lahzalar" className="font-bold text-gold-300 hover:text-gold-200">
              ← Barcha lahzalar
            </Link>
          </p>
        ) : null}
        <LahzalarRoyxati
          boshlangich={natija.lahzalar}
          davomi={natija.davomi}
          yuklashXatosi={natija.xato || !supabase}
          tadbir={tadbir ?? null}
          faqatYozish={faqatYozish}
          toldirilmagan={!!profil && !profil.toldirilgan}
          men={
            profil && profil.toldirilgan
              ? {
                  id: profil.id,
                  toliq_ism: profil.toliq_ism,
                  avatar_url: profil.avatar_url,
                  admin: profil.rol === "admin",
                }
              : null
          }
        />
      </Container>
    </>
  );
}
