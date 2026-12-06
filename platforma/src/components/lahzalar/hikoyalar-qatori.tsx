"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { HikoyaYozish } from "@/components/lahzalar/hikoya-yozish";
import { MuallifAvatari } from "@/components/lenta/muallif-avatari";
import type { HikoyaGuruh } from "@/lib/data/lahzalar-hikoya";
import { cn } from "@/lib/utils";

const DAVOMIYLIK = 5000; // bitta lahza ko‘rsatilish vaqti, ms
const SAQLASH_KALITI = "lahzalar-korilgan";
const MAKS_MATN = 700;

function oldin(iso: string) {
  const d = Math.max(0, Date.now() - new Date(iso).getTime());
  const daq = Math.floor(d / 60000);
  if (daq < 1) return "hozirgina";
  if (daq < 60) return `${daq} daq oldin`;
  const soat = Math.floor(daq / 60);
  if (soat < 24) return `${soat} soat oldin`;
  return `${Math.floor(soat / 24)} kun oldin`;
}

function korilganlarniOl(): Set<string> {
  try {
    const xom = window.localStorage.getItem(SAQLASH_KALITI);
    return new Set(xom ? (JSON.parse(xom) as string[]) : []);
  } catch {
    return new Set();
  }
}

function korilganlarniSaqla(s: Set<string>) {
  try {
    window.localStorage.setItem(SAQLASH_KALITI, JSON.stringify([...s].slice(-500)));
  } catch {
    /* brauzer saqlashga ruxsat bermasa — e’tiborsiz */
  }
}

type Men = { id: string; toliq_ism: string; avatar_url: string | null } | null;

export function HikoyalarQatori({ guruhlar, men }: { guruhlar: HikoyaGuruh[]; men: Men }) {
  const [korilgan, setKorilgan] = useState<Set<string>>(() => new Set());
  const [ochiq, setOchiq] = useState<number | null>(null);
  const [yozish, setYozish] = useState(false);
  const router = useRouter();
  const qator = useRef<HTMLDivElement>(null);
  const sudrash = useRef({ faol: false, x: 0, boshlandi: 0, harakat: false });

  // localStorage faqat brauzerda bor: server bilan mos kelishi uchun mount'dan keyin o‘qiladi.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setKorilgan(korilganlarniOl()), []);

  // Ko‘rilmaganlar oldinda, so‘ng ko‘rilganlar (har birining ichida — yangisi birinchi).
  const tartib = useMemo(() => {
    const tola = (g: HikoyaGuruh) => g.lahzalar.every((l) => korilgan.has(l.id));
    return [...guruhlar].sort((a, b) => Number(tola(a)) - Number(tola(b)) || b.oxirgi.localeCompare(a.oxirgi));
    // Qator tartibi viewer ochiq paytda o‘zgarmasligi uchun faqat yopiq holatda qayta hisoblanadi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guruhlar, ochiq === null ? korilgan : null]);

  const belgila = useCallback((id: string) => {
    setKorilgan((eski) => {
      if (eski.has(id)) return eski;
      const yangi = new Set(eski).add(id);
      korilganlarniSaqla(yangi);
      return yangi;
    });
  }, []);

  // Kompyuterda mishka bilan tortib surish (sensorli ekranda brauzerning o‘z surishi ishlaydi).
  function bosildi(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !qator.current) return;
    sudrash.current = { faol: true, x: e.clientX, boshlandi: qator.current.scrollLeft, harakat: false };
  }
  function siljidi(e: React.PointerEvent<HTMLDivElement>) {
    const s = sudrash.current;
    if (!s.faol || !qator.current) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 5) s.harakat = true;
    if (s.harakat) qator.current.scrollLeft = s.boshlandi - dx;
  }
  function qoyildi() {
    sudrash.current.faol = false;
  }
  function tugmaBosildi(i: number) {
    if (sudrash.current.harakat) {
      sudrash.current.harakat = false;
      return;
    }
    setOchiq(i);
  }
  function tugmalar(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    qator.current?.scrollBy({ left: e.key === "ArrowRight" ? 240 : -240, behavior: "smooth" });
  }

  if (!men && guruhlar.length === 0) return null;

  return (
    <section aria-label="Lahzalar" className="mb-6">
      <div
        ref={qator}
        role="region"
        aria-label="Lahzalar qatori. Chap va o‘ng strelkalar bilan suring"
        onPointerDown={bosildi}
        onPointerMove={siljidi}
        onPointerUp={qoyildi}
        onPointerLeave={qoyildi}
        onKeyDown={tugmalar}
        className="surface-card flex cursor-grab touch-pan-x snap-x gap-4 overflow-x-auto overscroll-x-contain px-4 py-4 select-none active:cursor-grabbing sm:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {men ? (
          <button
            type="button"
            onClick={() => setYozish(true)}
            draggable={false}
            className="group flex w-[4.5rem] shrink-0 snap-start flex-col items-center gap-1.5 sm:w-20"
          >
            <span className="relative">
              <MuallifAvatari ism={men.toliq_ism} url={men.avatar_url} className="size-16 sm:size-[4.5rem]" />
              <span className="absolute -bottom-0.5 -right-0.5 inline-flex size-6 items-center justify-center rounded-full border-2 border-bg bg-gold-400 text-ink-950 transition-transform group-hover:scale-110">
                <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
              </span>
            </span>
            <span className="w-full truncate text-center text-[0.7rem] font-bold">Lahza qo‘shish</span>
          </button>
        ) : null}

        {tartib.map((g) => {
          const tola = g.lahzalar.every((l) => korilgan.has(l.id));
          return (
            <button
              key={g.muallif.id}
              type="button"
              draggable={false}
              onClick={() => tugmaBosildi(guruhlar.indexOf(g))}
              aria-label={`${g.muallif.toliq_ism} lahzalarini ko‘rish${tola ? "" : " (yangi)"}`}
              className="flex w-[4.5rem] shrink-0 snap-start flex-col items-center gap-1.5 sm:w-20"
            >
              <span
                className={cn(
                  "rounded-full p-[3px]",
                  tola ? "bg-fg-muted/30" : "bg-linear-to-tr from-gold-300 via-amber-500 to-rose-500",
                )}
              >
                <span className="block rounded-full bg-bg p-[2px]">
                  <MuallifAvatari ism={g.muallif.toliq_ism} url={g.muallif.avatar_url} className="size-14 sm:size-16" />
                </span>
              </span>
              <span className={cn("w-full truncate text-center text-[0.7rem]", tola ? "text-fg-muted" : "font-bold")}>
                {g.muallif.toliq_ism.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      {yozish && men ? (
        <HikoyaYozish menId={men.id} yop={() => setYozish(false)} yaratildi={() => router.refresh()} />
      ) : null}

      {ochiq !== null ? (
        <HikoyaKorgazmasi
          guruhlar={tartib}
          boshlang={Math.max(0, tartib.findIndex((g) => g === guruhlar[ochiq]))}
          belgila={belgila}
          yop={() => setOchiq(null)}
        />
      ) : null}
    </section>
  );
}

function HikoyaKorgazmasi({
  guruhlar,
  boshlang,
  belgila,
  yop,
}: {
  guruhlar: HikoyaGuruh[];
  boshlang: number;
  belgila: (id: string) => void;
  yop: () => void;
}) {
  const [ui, setUi] = useState(boshlang); // foydalanuvchi indeksi
  const [si, setSi] = useState(0); // lahza indeksi
  const [p, setP] = useState(0); // 0..1
  const [ushlandi, setUshlandi] = useState(false);
  const [ochiqTugma, setOchiqTugma] = useState(false);
  const o = useRef(0); // o‘tgan vaqt, ms
  const bosish = useRef({ x: 0, y: 0, t: 0, ushlagan: false, taymer: 0 as unknown as ReturnType<typeof setTimeout> });

  const g = guruhlar[ui];
  const lahza = g?.lahzalar[si];

  const sifirla = useCallback(() => {
    o.current = 0;
    setP(0);
  }, []);

  const keyingiFoydalanuvchi = useCallback(() => {
    if (ui + 1 >= guruhlar.length) return yop();
    setUi(ui + 1);
    setSi(0);
    sifirla();
  }, [ui, guruhlar.length, yop, sifirla]);

  const oldingiFoydalanuvchi = useCallback(() => {
    if (ui === 0) return sifirla();
    setUi(ui - 1);
    setSi(0);
    sifirla();
  }, [ui, sifirla]);

  const keyingi = useCallback(() => {
    if (g && si + 1 < g.lahzalar.length) {
      setSi(si + 1);
      sifirla();
    } else keyingiFoydalanuvchi();
  }, [g, si, keyingiFoydalanuvchi, sifirla]);

  const oldingi = useCallback(() => {
    if (si > 0) {
      setSi(si - 1);
      sifirla();
    } else if (ui > 0) {
      setUi(ui - 1);
      setSi(Math.max(0, guruhlar[ui - 1].lahzalar.length - 1));
      sifirla();
    } else sifirla();
  }, [si, ui, guruhlar, sifirla]);

  // Ko‘rilgan deb belgilash
  useEffect(() => {
    if (lahza) belgila(lahza.id);
  }, [lahza, belgila]);

  // Progress: pauzada to‘xtaydi, vaqt tugasa keyingisiga o‘tadi
  useEffect(() => {
    if (ushlandi || !lahza) return;
    let raf = 0;
    let oxirgi = performance.now();
    const qadam = (t: number) => {
      o.current += t - oxirgi;
      oxirgi = t;
      if (o.current >= DAVOMIYLIK) {
        keyingi();
        return;
      }
      setP(o.current / DAVOMIYLIK);
      raf = requestAnimationFrame(qadam);
    };
    raf = requestAnimationFrame(qadam);
    return () => cancelAnimationFrame(raf);
  }, [ushlandi, lahza, keyingi]);

  // Klaviatura va sahifa skrollini qulflash
  useEffect(() => {
    const eski = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const bosildi = (e: KeyboardEvent) => {
      if (e.key === "Escape") yop();
      else if (e.key === "ArrowRight") keyingi();
      else if (e.key === "ArrowLeft") oldingi();
      else if (e.key === " ") {
        e.preventDefault();
        setUshlandi((v) => !v);
      }
    };
    window.addEventListener("keydown", bosildi);
    return () => {
      document.body.style.overflow = eski;
      window.removeEventListener("keydown", bosildi);
    };
  }, [keyingi, oldingi, yop]);

  useEffect(() => () => clearTimeout(bosish.current.taymer), []);

  if (!g || !lahza) return null;

  function pastga(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("a,button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = bosish.current;
    b.x = e.clientX;
    b.y = e.clientY;
    b.t = Date.now();
    b.ushlagan = false;
    clearTimeout(b.taymer);
    b.taymer = setTimeout(() => {
      b.ushlagan = true;
      setUshlandi(true);
    }, 220);
  }

  function yuqoriga(e: React.PointerEvent<HTMLDivElement>) {
    const b = bosish.current;
    if (!b.t) return;
    clearTimeout(b.taymer);
    const dx = e.clientX - b.x;
    const dy = e.clientY - b.y;
    b.t = 0;
    setUshlandi(false);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return yop();
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? keyingiFoydalanuvchi() : oldingiFoydalanuvchi();
    if (b.ushlagan) return; // uzoq bosib turish — faqat pauza edi
    const kenglik = e.currentTarget.getBoundingClientRect().width;
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    if (x < kenglik / 3) oldingi();
    else keyingi();
  }

  function bekor() {
    clearTimeout(bosish.current.taymer);
    bosish.current.t = 0;
    setUshlandi(false);
  }

  const rasm = lahza.rasmlar[0];
  const uzun = lahza.matn.length > MAKS_MATN;
  const matn = uzun && !ochiqTugma ? `${lahza.matn.slice(0, MAKS_MATN).trimEnd()}…` : lahza.matn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${g.muallif.toliq_ism} lahzalari`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 sm:p-4"
    >
      <div
        onPointerDown={pastga}
        onPointerUp={yuqoriga}
        onPointerCancel={bekor}
        className="relative h-full w-full touch-none select-none overflow-hidden bg-ink-950 text-white sm:h-[min(100%,52rem)] sm:max-w-[26rem] sm:rounded-3xl"
      >
        {rasm ? (
          <Image src={rasm} alt="" fill sizes="420px" unoptimized className="object-cover" draggable={false} priority />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-gold-500/40 via-ink-900 to-ink-950" />
        )}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/70 to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/80 to-transparent" />

        {/* Progress barlar */}
        <div className="absolute inset-x-3 top-3 z-10 flex gap-1" aria-hidden="true">
          {g.lahzalar.map((l, i) => (
            <span key={l.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
              <span
                className="block h-full bg-white"
                style={{ width: i < si ? "100%" : i === si ? `${p * 100}%` : "0%" }}
              />
            </span>
          ))}
        </div>

        {/* Muallif */}
        <div className="absolute inset-x-3 top-6 z-10 flex items-center gap-2.5">
          <MuallifAvatari ism={g.muallif.toliq_ism} url={g.muallif.avatar_url} className="size-9" />
          <div className="min-w-0 flex-1">
            {g.muallif.username ? (
              <Link href={`/profil/${g.muallif.username}`} className="block truncate text-sm font-extrabold hover:underline">
                {g.muallif.toliq_ism}
              </Link>
            ) : (
              <p className="truncate text-sm font-extrabold">{g.muallif.toliq_ism}</p>
            )}
            <p className="text-[0.7rem] text-white/70" suppressHydrationWarning>
              {oldin(lahza.yaratilgan)}
              {ushlandi ? " · pauza" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={yop}
            aria-label="Yopish"
            className="inline-flex size-9 items-center justify-center rounded-full bg-black/40 hover:bg-black/60"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Matn */}
        {lahza.matn ? (
          <div
            className={cn(
              "absolute inset-x-0 z-10 px-5 pb-8",
              rasm ? "bottom-0" : "top-1/2 -translate-y-1/2 text-center text-xl font-extrabold",
            )}
          >
            <p className={cn("max-h-[45dvh] overflow-y-auto whitespace-pre-wrap break-words", rasm && "text-sm leading-relaxed")}>
              {matn}
            </p>
            {uzun ? (
              <button
                type="button"
                onClick={() => setOchiqTugma((v) => !v)}
                className="mt-2 text-xs font-extrabold text-gold-300 hover:underline"
              >
                {ochiqTugma ? "Qisqartirish" : "To‘liq o‘qish"}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
