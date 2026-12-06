import { redirect } from "next/navigation";

/** «Amaliyot» endi «Kurslarim» ichida: eski havola yangi joyga yo‘naltiriladi. */
export default async function AmaliyotSahifasi({ searchParams }: { searchParams: Promise<{ bolim?: string }> }) {
  const { bolim } = await searchParams;
  redirect(`/panel/kurslarim?tab=amaliyot${bolim === "erkin" ? "&bolim=erkin" : ""}`);
}
