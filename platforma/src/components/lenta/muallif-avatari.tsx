import Image from "next/image";
import { cn } from "@/lib/utils";

export function MuallifAvatari({
  ism,
  url,
  className,
}: {
  ism: string;
  url: string | null;
  className?: string;
}) {
  const bosh = ism.trim().charAt(0).toUpperCase() || "U";
  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-gold-300 to-gold-500 text-sm font-black text-ink-950 ring-1 ring-gold-400/40",
        className,
      )}
    >
      {url ? (
        <Image src={url} alt="" fill sizes="96px" className="object-cover" unoptimized />
      ) : (
        <span aria-hidden="true">{bosh}</span>
      )}
    </span>
  );
}
