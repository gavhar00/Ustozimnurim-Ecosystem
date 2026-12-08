"use client";

import { useState } from "react";
import { Code2 as Github, Globe2, LoaderCircle } from "lucide-react";
import { FormXabar } from "@/components/ui/form";
import { supabaseBrauzer } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function GoogleKirishTugmasi() {
  const [xato, setXato] = useState<string | null>(null);
  const [yuklanmoqda, setYuklanmoqda] = useState<"google" | "github" | null>(null);

  async function oauthBilanKirish(provider: "google" | "github") {
    const supabase = supabaseBrauzer();
    if (!supabase) {
      setXato("Kirish tizimi hali ulanmagan.");
      return;
    }

    setYuklanmoqda(provider);
    setXato(null);
    const keyin = new URLSearchParams(window.location.search).get("keyin");
    const next = keyin && keyin.startsWith("/") && !keyin.startsWith("//")
      ? keyin
      : "/panel";
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", next);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: callback.toString() },
    });

    if (error) {
      setXato(`${provider === "google" ? "Google" : "GitHub"} orqali kirib bo‘lmadi. Birozdan so‘ng qayta urinib ko‘ring.`);
      setYuklanmoqda(null);
    }
  }

  return (
    <div className="space-y-3">
      {xato ? <FormXabar>{xato}</FormXabar> : null}
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={() => oauthBilanKirish("google")}
        disabled={yuklanmoqda !== null}
      >
        {yuklanmoqda === "google" ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Globe2 className="size-4" aria-hidden="true" />
        )}
        Google bilan davom etish
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={() => oauthBilanKirish("github")}
        disabled={yuklanmoqda !== null}
      >
        {yuklanmoqda === "github" ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Github className="size-4" aria-hidden="true" />
        )}
        GitHub bilan davom etish
      </Button>
    </div>
  );
}
