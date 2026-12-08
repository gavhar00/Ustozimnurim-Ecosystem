import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { xavfsizIchkiManzil } from "@/lib/profil-toldirish";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = xavfsizIchkiManzil(request.nextUrl.searchParams.get("next"));
  // Parolni tiklash havolasi: sessiya ochiladi va to‘g‘ridan-to‘g‘ri yangi parol sahifasiga o‘tiladi.
  const parolTiklash = next.startsWith("/parolni-yangilash");
  const xatoManzili = parolTiklash ? "/parolni-tiklash?xato=havola" : "/kirish?xato=oauth";
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const supabase = await supabaseServer();
  if (!supabase || (!code && !tokenHash)) {
    return NextResponse.redirect(new URL(xatoManzili, request.url));
  }

  // token_hash — email havolasi (boshqa qurilmada ham ishlaydi); code — OAuth/PKCE.
  const { error } = tokenHash
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
    : await supabase.auth.exchangeCodeForSession(code as string);
  if (error) {
    return NextResponse.redirect(new URL(xatoManzili, request.url));
  }
  if (parolTiklash) {
    return NextResponse.redirect(new URL("/parolni-yangilash", request.url));
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(new URL("/kirish?xato=oauth", request.url));
  }

  const { data: profil } = await supabase
    .from("profillar")
    .select("profil_toldirilgan")
    .eq("id", user.id)
    .maybeSingle();
  const manzil = profil?.profil_toldirilgan ? next : "/profil/toldirish";
  return NextResponse.redirect(new URL(manzil, request.url));
}
