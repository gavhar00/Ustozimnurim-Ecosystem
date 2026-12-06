import type { MetadataRoute } from "next";

/** Ilova sifatida o‘rnatilganda ochilish ekrani qora bo‘ladi (oq fon chiqmaydi). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UstozimNurim",
    short_name: "UstozimNurim",
    start_url: "/",
    display: "standalone",
    background_color: "#27282d",
    theme_color: "#27282d",
    icons: [
      { src: "/ilova/ikonka-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/ilova/ikonka-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
