"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Check, Clock, Handshake, MessageSquare, Search, UserPlus, Users } from "lucide-react";
import { sorovYubor } from "@/app/ijtimoiy/amallar";
import { BekorTugmasi, JavobTugmalari } from "@/components/ijtimoiy/sorov-tugmalari";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { QisqaProfil, SorovQatori } from "@/lib/data/ijtimoiy";
import { cn } from "@/lib/utils";

type Bolim = "hamma" | "boglangan" | "kelgan" | "yuborilgan";

function Avatar({ p }: { p: QisqaProfil }) {
  const bosh = p.toliq_ism.trim().charAt(0).toUpperCase() || "U";
  return (
    <span className="relative inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-400/15 font-black text-gold-300">
      {p.avatar_url ? (
        <Image src={p.avatar_url} alt="" fill sizes="96px" className="object-cover" unoptimized />
      ) : (
        <span aria-hidden="true">{bosh}</span>
      )}
    </span>
  );
}

function Qator({ p, amal }: { p: QisqaProfil; amal?: React.ReactNode }) {
  const ichi = (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar p={p} />
      <div className="min-w-0">
        <p className="truncate font-bold text-fg">{p.toliq_ism}</p>
        <p className="truncate text-xs text-fg-muted">
          {p.username ? `@${p.username}` : "—"}
          {p.kasb ? ` · ${p.kasb}` : ""}
        </p>
      </div>
    </div>
  );
  return (
    <li className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
      {p.username ? (
        <Link href={`/profil/${p.username}`} className="min-w-0 flex-1">
          {ichi}
        </Link>
      ) : (
        <div className="min-w-0 flex-1">{ichi}</div>
      )}
      <div className="flex shrink-0 items-center gap-2">
        {p.hamkorlikka_ochiq ? (
          <span title="Hamkorlikka ochiq" className="inline-flex size-8 items-center justify-center rounded-full bg-[#5fd39b]/10 text-[#9fe4c2]">
            <Handshake className="size-4" aria-hidden="true" />
            <span className="sr-only">Hamkorlikka ochiq</span>
          </span>
        ) : null}
        {amal}
      </div>
    </li>
  );
}

function SorovTugmasi({ id, boshlangich }: { id: string; boshlangich: "yoq" | "yuborilgan" }) {
  const [holat, setHolat] = useState(boshlangich);
  const [xato, setXato] = useState<string | null>(null);
  const [band, start] = useTransition();
  if (holat === "yuborilgan") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong px-3 py-1.5 text-xs font-bold text-fg-muted">
        <Clock className="size-3.5" aria-hidden="true" /> So‘rov yuborilgan
      </span>
    );
  }
  return (
    <span className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={band}
        onClick={() =>
          start(async () => {
            setXato(null);
            const n = await sorovYubor(id);
            if (n.xato) setXato(n.xato);
            else setHolat("yuborilgan");
          })
        }
      >
        <UserPlus className="size-4" aria-hidden="true" /> Bog‘lanish
      </Button>
      {xato ? <span className="text-xs text-[#ffb3ad]">{xato}</span> : null}
    </span>
  );
}

export function BoglanishlarPaneli({
  hamma,
  boglangan,
  kelgan,
  yuborilgan,
}: {
  hamma: QisqaProfil[];
  boglangan: QisqaProfil[];
  kelgan: SorovQatori[];
  yuborilgan: SorovQatori[];
}) {
  const [bolim, setBolim] = useState<Bolim>("hamma");
  const [soz, setSoz] = useState("");

  const boglanganIdlar = useMemo(() => new Set(boglangan.map((p) => p.id)), [boglangan]);
  const kelganIdlar = useMemo(() => new Set(kelgan.map((s) => s.profil.id)), [kelgan]);
  const yuborilganIdlar = useMemo(() => new Set(yuborilgan.map((s) => s.profil.id)), [yuborilgan]);

  const q = soz.trim().toLowerCase();
  const mos = (p: QisqaProfil) =>
    !q ||
    p.toliq_ism.toLowerCase().includes(q) ||
    (p.username ?? "").toLowerCase().includes(q) ||
    (p.kasb ?? "").toLowerCase().includes(q);

  const bolimlar: { kalit: Bolim; nom: string; soni: number }[] = [
    { kalit: "hamma", nom: "Hamma odamlar", soni: hamma.length },
    { kalit: "boglangan", nom: "Bog‘lanishlarim", soni: boglangan.length },
    { kalit: "kelgan", nom: "Kelgan so‘rovlar", soni: kelgan.length },
    { kalit: "yuborilgan", nom: "Yuborilgan", soni: yuborilgan.length },
  ];

  let royxat: React.ReactNode[] = [];
  if (bolim === "hamma") {
    royxat = hamma.filter(mos).map((p) => (
      <Qator
        key={p.id}
        p={p}
        amal={
          boglanganIdlar.has(p.id) ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-[#5fd39b]/40 bg-[#5fd39b]/10 px-3 py-1.5 text-xs font-bold text-[#9fe4c2]">
                <Check className="size-3.5" aria-hidden="true" /> Bog‘langansiz
              </span>
              <Link href={`/xabarlar?kim=${p.id}`} className="inline-flex items-center gap-1.5 rounded-pill bg-gold-400 px-3 py-1.5 text-xs font-black text-ink-950 hover:bg-gold-300">
                <MessageSquare className="size-3.5" aria-hidden="true" /> Xabar
              </Link>
            </>
          ) : kelganIdlar.has(p.id) ? (
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong px-3 py-1.5 text-xs font-bold text-gold-300">
              <Clock className="size-3.5" aria-hidden="true" /> Sizga so‘rov yuborgan
            </span>
          ) : (
            <SorovTugmasi id={p.id} boshlangich={yuborilganIdlar.has(p.id) ? "yuborilgan" : "yoq"} />
          )
        }
      />
    ));
  } else if (bolim === "boglangan") {
    royxat = boglangan.filter(mos).map((p) => (
      <Qator
        key={p.id}
        p={p}
        amal={
          <Link href={`/xabarlar?kim=${p.id}`} className="inline-flex items-center gap-1.5 rounded-pill bg-gold-400 px-3 py-1.5 text-xs font-black text-ink-950 hover:bg-gold-300">
            <MessageSquare className="size-3.5" aria-hidden="true" /> Xabar
          </Link>
        }
      />
    ));
  } else if (bolim === "kelgan") {
    royxat = kelgan.filter((s) => mos(s.profil)).map((s) => <Qator key={s.id} p={s.profil} amal={<JavobTugmalari sorovId={s.id} />} />);
  } else {
    royxat = yuborilgan.filter((s) => mos(s.profil)).map((s) => <Qator key={s.id} p={s.profil} amal={<BekorTugmasi sorovId={s.id} />} />);
  }

  return (
    <div className="mt-6">
      <label className="relative block">
        <span className="sr-only">Odamlarni qidirish</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden="true" />
        <input
          type="search"
          value={soz}
          onChange={(e) => setSoz(e.target.value)}
          placeholder="Ism, username yoki kasb bo‘yicha qidirish"
          className="h-12 w-full rounded-xl border border-border-subtle bg-bg-card pl-10 pr-3 text-sm font-semibold text-fg outline-none focus:border-gold-400/70"
        />
      </label>

      <div role="tablist" aria-label="Bog‘lanishlar bo‘limlari" className="mt-4 flex gap-1 overflow-x-auto rounded-full border border-border-subtle p-0.5">
        {bolimlar.map((b) => (
          <button
            key={b.kalit}
            type="button"
            role="tab"
            aria-selected={bolim === b.kalit}
            onClick={() => setBolim(b.kalit)}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold transition-colors",
              bolim === b.kalit ? "bg-gold-400 text-ink-950" : "text-fg-muted hover:text-fg",
            )}
          >
            {b.nom}
            <span className={cn("ml-1.5 text-xs", bolim === b.kalit ? "text-ink-950/70" : "text-gold-300")}>{b.soni}</span>
          </button>
        ))}
      </div>

      {royxat.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            ikona={<Users className="size-7" aria-hidden="true" />}
            sarlavha={q ? "Hech kim topilmadi" : "Bu bo‘limda hozircha hech kim yo‘q"}
            izoh={q ? "Qidiruv so‘zini o‘zgartirib ko‘ring." : undefined}
          />
        </div>
      ) : (
        <ul className="mt-5 space-y-3">{royxat}</ul>
      )}
    </div>
  );
}
