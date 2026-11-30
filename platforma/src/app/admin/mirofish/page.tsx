import type { Metadata } from "next";
import { ExternalLink, Fish, PlugZap } from "lucide-react";

export const metadata: Metadata = { title: "MiroFish", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function holat(backend: string | undefined): Promise<"ulanmagan" | "ishlayapti" | "javob_yoq"> {
  if (!backend) return "ulanmagan";
  try {
    const r = await fetch(`${backend.replace(/\/$/, "")}/health`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    return r.ok ? "ishlayapti" : "javob_yoq";
  } catch {
    return "javob_yoq";
  }
}

const NOM = {
  ulanmagan: "Ulanmagan",
  ishlayapti: "Ishlayapti",
  javob_yoq: "Server javob bermayapti",
} as const;

export default async function AdminMiroFish() {
  const backend = process.env.MIROFISH_BACKEND_URL;
  const oyna = process.env.MIROFISH_FRONTEND_URL;
  const h = await holat(backend);

  return (
    <>
      <header>
        <h1 className="inline-flex items-center gap-2 text-2xl font-black leading-tight sm:text-3xl">
          <Fish className="size-7 text-gold-300" aria-hidden="true" /> MiroFish — bashorat vositasi
        </h1>
        <p className="mt-2 leading-relaxed text-fg-muted">
          Ko‘p agentli sun’iy intellekt dasturi: yangilik, hujjat yoki raqamli ma’lumotdan simulyatsiya qilingan dunyo yaratib,
          natijani taxmin qiladi. U alohida serverda ishlaydi, bu sahifa unga ulanadi.
        </p>
      </header>

      <section className="surface-card mt-7 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 font-extrabold">
            <PlugZap className="size-5 text-gold-300" aria-hidden="true" /> Holati:{" "}
            <span className={h === "ishlayapti" ? "text-emerald-400" : h === "javob_yoq" ? "text-red-400" : "text-fg-muted"}>{NOM[h]}</span>
          </p>
          {oyna && h === "ishlayapti" ? (
            <a
              href={oyna}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-gold-400 px-5 font-extrabold text-bg hover:bg-gold-300"
            >
              MiroFish’ni ochish <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        {h !== "ishlayapti" ? (
          <div className="mt-5 space-y-3 text-sm leading-relaxed text-fg-muted">
            <p>
              MiroFish Vercel’da ishlamaydi (alohida Python serveri kerak). Uni VPS yoki o‘z kompyuteringizda Docker bilan
              ishga tushiring: <code className="font-[family-name:var(--font-mono-code)]">platforma/mirofish/</code> papkasida
              tayyor <code className="font-[family-name:var(--font-mono-code)]">docker-compose.yml</code> va{" "}
              <code className="font-[family-name:var(--font-mono-code)]">.env.example</code> bor.
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <code className="font-[family-name:var(--font-mono-code)]">.env.example</code> ni <code className="font-[family-name:var(--font-mono-code)]">.env</code> qiling
                va LLM_API_KEY hamda ZEP_API_KEY ni o‘zingiz kiriting.
              </li>
              <li><code className="font-[family-name:var(--font-mono-code)]">docker compose up -d</code></li>
              <li>
                Vercel → Settings → Environment Variables’ga qo‘shing:{" "}
                <code className="font-[family-name:var(--font-mono-code)]">MIROFISH_BACKEND_URL</code> (masalan https://mirofish.sizning-domen.uz:5001) va{" "}
                <code className="font-[family-name:var(--font-mono-code)]">MIROFISH_FRONTEND_URL</code>.
              </li>
            </ol>
            {h === "javob_yoq" ? <p className="font-bold text-red-400">MIROFISH_BACKEND_URL berilgan, lekin server /health ga javob bermadi.</p> : null}
          </div>
        ) : null}
      </section>

      <p className="mt-4 text-xs text-fg-muted">
        MiroFish litsenziyasi — AGPL-3.0. Platforma kodiga qo‘shilmagan, alohida xizmat sifatida ulanadi. Simulyatsiya LLM
        hisobingizdan pul sarflaydi; boshlash uchun 40 raunddan kam qiling.
      </p>
    </>
  );
}
