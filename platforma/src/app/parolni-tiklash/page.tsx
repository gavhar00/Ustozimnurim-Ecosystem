import type { Metadata } from "next";
import Link from "next/link";
import { AuthQobiq } from "@/components/auth/auth-qobiq";
import { ParolTiklashFormasi } from "@/components/auth/parol-tiklash-formasi";
import { FormXabar } from "@/components/ui/form";

export const metadata: Metadata = {
  title: "Parolni tiklash",
  description: "Parolingizni tiklash uchun email manzilingizni kiriting.",
  robots: { index: false, follow: true },
};

export default async function ParolniTiklashSahifasi({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { xato } = await searchParams;
  return (
    <AuthQobiq
      sarlavha="Parolni tiklash"
      izoh="Email manzilingizni kiriting — parolni yangilash havolasini yuboramiz."
      pastki={
        <Link
          href="/kirish"
          className="font-bold text-gold-300 hover:text-gold-200"
        >
          Kirish sahifasiga qaytish
        </Link>
      }
    >
      {xato === "havola" ? (
        <div className="mb-5">
          <FormXabar>
            Havola eskirgan yoki boshqa qurilmada ochilgan. Yangi havola so‘rang va uni xuddi shu brauzerda oching.
          </FormXabar>
        </div>
      ) : null}
      <ParolTiklashFormasi />
    </AuthQobiq>
  );
}
