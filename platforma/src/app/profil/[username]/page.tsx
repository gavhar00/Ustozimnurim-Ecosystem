import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ExternalLink,
  Code2 as Github,
  Handshake,
  Link2,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";
import { AloqaTugmalari } from "@/components/ijtimoiy/aloqa-tugmalari";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/primitives";
import { joriyProfil } from "@/lib/auth";
import { aloqaHolati } from "@/lib/data/ijtimoiy";
import { meningStatistikam } from "@/lib/data/duel";
import { profilUsernameBoyicha } from "@/lib/data/profil";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profil = await profilUsernameBoyicha(username);

  if (!profil) return { title: "Profil topilmadi" };

  return {
    title: `${profil.toliq_ism} (@${profil.username})`,
    description:
      profil.bio?.slice(0, 160) ??
      `${profil.toliq_ism} — UstozimNurim platformasidagi profil.`,
  };
}

export default async function OmmaviyProfil({ params }: Props) {
  const { username } = await params;

  const profil = await profilUsernameBoyicha(username);
  if (!profil) notFound();

  const koruvchi = await joriyProfil();
  const ozimi = koruvchi?.id === profil.id;

  const [aloqa, duelStat] = await Promise.all([
    aloqaHolati(profil.id, koruvchi?.id ?? null),
    meningStatistikam(profil.id),
  ]);

  const havolalar = [
    { kalit: "github", nom: "GitHub", Ikona: Github },
    { kalit: "telegram", nom: "Telegram", Ikona: Send },
    { kalit: "linkedin", nom: "LinkedIn", Ikona: Link2 },
    { kalit: "portfolio", nom: "Sayt", Ikona: ExternalLink },
  ] as const;

  return (
    <Container className="py-8 sm:py-10">
      {/* Muqova va asosiy ma'lumot */}
      <header className="surface-card overflow-hidden p-0">
        {/* Muqova */}
        <div className="relative h-36 sm:h-48 lg:h-56">
          {profil.muqova_url ? (
            <Image
              src={profil.muqova_url}
              alt=""
              fill
              priority
              sizes="(max-width: 1240px) 100vw, 1240px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div
              aria-hidden="true"
              className="size-full bg-linear-[110deg,var(--color-ink-700),var(--color-gold-700)_55%,var(--color-ink-800)]"
            />
          )}

          {/* Pastki soyali o'tish — avatar va matn aniq ko'rinishi uchun */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-linear-[to_top,var(--bg-card),transparent] opacity-70"
          />
        </div>

        <div className="relative z-10 px-6 pb-7 sm:px-8">
          {/* Avatar + amal tugmalari */}
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4 sm:-mt-16">
            {profil.avatar_url ? (
              <Image
                src={profil.avatar_url}
                alt={`${profil.toliq_ism} avatari`}
                width={128}
                height={128}
                unoptimized
                className="size-28 rounded-3xl object-cover shadow-[0_18px_40px_-16px_rgba(0,0,0,0.8)] ring-4 ring-bg-card sm:size-32"
              />
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex size-28 items-center justify-center rounded-3xl bg-gold-400/20 text-4xl font-black text-gold-200 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.8)] ring-4 ring-bg-card sm:size-32"
              >
                {profil.toliq_ism.trim().charAt(0).toUpperCase() || "U"}
              </span>
            )}

            <div className="mb-1 flex flex-wrap gap-2">
              {ozimi ? (
                <>
                  <ButtonLink href="/panel/profil" variant="secondary" size="sm">
                    Profilni tahrirlash
                  </ButtonLink>
                  <ButtonLink href="/profil/toldirish?keyin=/panel/profil" variant="outline" size="sm">
                    Profilni to‘ldirish
                  </ButtonLink>
                </>
              ) : koruvchi ? (
                <AloqaTugmalari
                  profilId={profil.id}
                  boshlangichBoglanish={aloqa.boglanish}
                  boshlangichKuzatyapman={aloqa.kuzatyapman}
                />
              ) : null}
            </div>
          </div>

          {/* Ism va username */}
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-balance text-2xl font-black leading-tight sm:text-3xl">
              {profil.toliq_ism}
            </h1>
            <p className="font-mono text-sm text-gold-300">@{profil.username}</p>
          </div>

          {/* Qisqa belgilar */}
          {profil.kasb || profil.joylashuv || profil.hamkorlikka_ochiq ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {profil.kasb ? (
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-subtle px-3 py-1.5 text-sm text-fg-muted">
                  <Sparkles className="size-3.5 text-gold-400/70" aria-hidden="true" />
                  {profil.kasb}
                </span>
              ) : null}
              {profil.joylashuv ? (
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-subtle px-3 py-1.5 text-sm text-fg-muted">
                  <MapPin className="size-3.5 text-gold-400/70" aria-hidden="true" />
                  {profil.joylashuv}
                </span>
              ) : null}
              {profil.hamkorlikka_ochiq ? (
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-[#5fd39b]/40 bg-[#5fd39b]/10 px-3 py-1.5 text-sm font-bold text-[#9fe4c2]">
                  <Handshake className="size-3.5" aria-hidden="true" />
                  Hamkorlikka ochiq
                </span>
              ) : null}
            </div>
          ) : null}

          {profil.bio ? (
            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-fg-muted">
              {profil.bio}
            </p>
          ) : null}
          {ozimi && koruvchi ? (
            <div className="mt-5 max-w-md rounded-xl border border-border-subtle bg-ink-850/50 p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-bold text-fg">Profil to‘ldirilgan</span>
                <span className="font-black text-gold-300">{koruvchi.toldirishFoizi}%</span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-ink-700"
                role="progressbar"
                aria-label="Profil to‘ldirilganligi"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={koruvchi.toldirishFoizi}
              >
                <div className="h-full rounded-full bg-gold-400" style={{ width: `${koruvchi.toldirishFoizi}%` }} />
              </div>
            </div>
          ) : null}

          {/* Sonlar va havolalar bir qatorda */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-border-subtle pt-5">
            <dl className="flex flex-wrap gap-x-7 gap-y-2">
              {[
                { nom: "kuzatuvchi", son: aloqa.kuzatuvchilar },
                { nom: "kuzatilmoqda", son: aloqa.kuzatilganlar },
                { nom: "bog\u2018lanish", son: aloqa.boglanishlar },
                ...(duelStat
                  ? [
                      { nom: "duel reytingi", son: duelStat.reyting },
                      { nom: "duel g\u2018alabasi", son: duelStat.galabalar },
                    ]
                  : []),
              ].map((q) => (
                <div key={q.nom}>
                  <dt className="sr-only">{q.nom}</dt>
                  <dd className="text-xl font-black leading-tight text-fg">
                    {q.son}
                  </dd>
                  <dd className="text-xs text-fg-muted">{q.nom}</dd>
                </div>
              ))}
            </dl>

            <ul className="flex flex-wrap gap-2">
              {havolalar.map(({ kalit, nom, Ikona }) => {
                const url = profil.havolalar[kalit];
                if (!url) return null;
                return (
                  <li key={kalit}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-pill border border-border-subtle px-4 py-2 text-sm font-semibold text-fg-muted transition-colors hover:border-border-strong hover:text-gold-300"
                    >
                      <Ikona className="size-4" aria-hidden="true" />
                      {nom}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </header>
    </Container>
  );
}
