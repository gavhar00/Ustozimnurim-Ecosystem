import { supabaseServer } from "@/lib/supabase/server";
import { mualliflarXaritasi } from "@/lib/data/lenta";
import type { LentaMuallif } from "@/lib/lenta-turlari";

/** Hikoya (Stories) qatorida ko‘rsatiladigan lahzalar muddati (soat). */
export const HIKOYA_SOATLARI = 24;
const MAKS_LAHZA = 80;

export type HikoyaLahza = {
  id: string;
  matn: string;
  rasmlar: string[];
  yaratilgan: string;
};

export type HikoyaGuruh = {
  muallif: LentaMuallif;
  /** Eskidan yangiga tartiblangan. */
  lahzalar: HikoyaLahza[];
  oxirgi: string;
};

/** Oxirgi 24 soatdagi hikoyalar (hikoya = true), mualliflar bo‘yicha guruhlangan; yangisi birinchi. */
export async function lahzaHikoyalari(): Promise<HikoyaGuruh[]> {
  const supabase = await supabaseServer();
  if (!supabase) return [];
  const dan = new Date(Date.now() - HIKOYA_SOATLARI * 3600000).toISOString();
  const { data, error } = await supabase
    .from("lahzalar")
    .select("id, profil_id, matn, rasmlar, yaratilgan")
    .eq("holat", "tasdiqlangan")
    .eq("hikoya", true)
    .is("asl_id", null)
    .gte("yaratilgan", dan)
    .order("yaratilgan", { ascending: false })
    .limit(MAKS_LAHZA);
  if (error || !data?.length) return [];

  const qatorlar = data as { id: string; profil_id: string; matn: string; rasmlar: string[] | null; yaratilgan: string }[];
  const mualliflar = await mualliflarXaritasi(supabase, [...new Set(qatorlar.map((q) => q.profil_id))]);

  const guruhlar = new Map<string, HikoyaGuruh>();
  for (const q of qatorlar) {
    const muallif = mualliflar.get(q.profil_id);
    if (!muallif) continue;
    let g = guruhlar.get(q.profil_id);
    if (!g) {
      g = { muallif, lahzalar: [], oxirgi: q.yaratilgan };
      guruhlar.set(q.profil_id, g);
    }
    g.lahzalar.push({ id: q.id, matn: q.matn, rasmlar: q.rasmlar ?? [], yaratilgan: q.yaratilgan });
  }
  return [...guruhlar.values()].map((g) => ({ ...g, lahzalar: [...g.lahzalar].reverse() }));
}
