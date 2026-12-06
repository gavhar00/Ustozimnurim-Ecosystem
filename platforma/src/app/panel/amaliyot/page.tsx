import { redirect } from "next/navigation";

/** Panel ichidagi "Amaliyot" havolasi «Kurslarim» ichidagi bo‘limga olib boradi. */
export default function Sahifa() {
  redirect("/panel/kurslarim?tab=amaliyot");
}
