import type { Metadata } from "next";
import Link from "next/link";
import { AuthQobiq } from "@/components/auth/auth-qobiq";
import { ParolYangilashFormasi } from "@/components/auth/parol-yangilash-formasi";

export const metadata: Metadata = {
  title: "Yangi parol o‘rnatish",
  robots: { index: false, follow: false },
};

export default function ParolniYangilashSahifasi() {
  // Sessiya (yoki havoladagi token) tekshiruvi brauzerda, forma ichida bajariladi.
  return (
    <AuthQobiq
      sarlavha="Yangi parol o‘rnating"
      izoh="Yangi parolingizni kiriting. Shundan so‘ng shu parol bilan kirasiz."
      pastki={
        <Link href="/kirish" className="font-bold text-gold-300 hover:text-gold-200">
          Kirish sahifasiga qaytish
        </Link>
      }
    >
      <ParolYangilashFormasi />
    </AuthQobiq>
  );
}
