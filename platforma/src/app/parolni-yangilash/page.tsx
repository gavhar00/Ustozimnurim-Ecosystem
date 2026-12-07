import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthQobiq } from "@/components/auth/auth-qobiq";
import { ParolYangilashFormasi } from "@/components/auth/parol-yangilash-formasi";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Yangi parol o‘rnatish",
  robots: { index: false, follow: false },
};

export default async function ParolniYangilashSahifasi() {
  const supabase = await supabaseServer();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  // Havola orqali kelmagan (sessiyasiz) foydalanuvchi avval tiklash so‘rovini yuboradi.
  if (!data.user) redirect("/parolni-tiklash?xato=havola");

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
