"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, Images, MessagesSquare, Swords, type LucideIcon } from "lucide-react";
import { XabarBelgisi } from "@/components/layout/xabar-belgisi";
import { cn } from "@/lib/utils";

type Bolim = { nom: string; href: string; faol: string[]; Ikona: LucideIcon; belgi?: boolean };

/**
 * Tizimga kirgan foydalanuvchi uchun telefon pastki navigatsiyasi: 5 ta asosiy bo‘lim (Profil — yuqoridagi avatar orqali).
 */
const BOLIMLAR: Bolim[] = [
  { nom: "Bosh sahifa", href: "/lenta", faol: ["/lenta", "/panel$"], Ikona: Home },
  { nom: "Kurslarim", href: "/panel/kurslarim", faol: ["/panel/kurslarim", "/kurslar", "/amaliyot"], Ikona: BookOpen },
  { nom: "Duel", href: "/duel", faol: ["/duel"], Ikona: Swords },
  { nom: "Lahzalarim", href: "/lahzalar", faol: ["/lahzalar"], Ikona: Images },
  { nom: "Xabarlar", href: "/xabarlar", faol: ["/xabarlar"], Ikona: MessagesSquare, belgi: true },
  ];

function faolmi(yol: string, qoidalar: string[]) {
  return qoidalar.some((q) =>
    q.endsWith("$") ? yol === q.slice(0, -1) : yol === q || yol.startsWith(`${q}/`),
  );
}

export function PastkiMenyu() {
  const yol = usePathname();
  return (
    <nav
      aria-label="Asosiy bo‘limlar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {BOLIMLAR.map(({ nom, href, faol, Ikona, belgi }) => {
          const hozir = faolmi(yol, faol);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={hozir ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-bold transition-colors",
                  hozir ? "text-gold-300" : "text-fg-muted hover:text-fg",
                )}
              >
                <span className="relative">
                  <Ikona className="size-[22px]" aria-hidden="true" />
                  {belgi ? <XabarBelgisi /> : null}
                </span>
                {nom}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
