"use client";

import { useEffect } from "react";

/**
 * Hamma matn maydonlarida ishlaydigan yorliq: Ctrl/Cmd + Enter — maydon turgan formani yuboradi
 * (post, izoh, lahza, fikr va hokazo). Tahrirlagichlarning o‘z yorliqlari bilan to‘qnashmaydi:
 * ular hodisani o‘zlari to‘xtatadi (`preventDefault`).
 */
export function KlaviaturaYorliqlari() {
  useEffect(() => {
    const bosildi = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (!((e.ctrlKey || e.metaKey) && e.key === "Enter")) return;
      const el = e.target;
      if (!(el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement)) return;
      const forma = el.form;
      if (!forma) return;
      e.preventDefault();
      forma.requestSubmit();
    };
    document.addEventListener("keydown", bosildi);
    return () => document.removeEventListener("keydown", bosildi);
  }, []);

  return null;
}
