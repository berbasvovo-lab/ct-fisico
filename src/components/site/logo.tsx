import { Img as Image } from "./img";
import { LogoBadge } from "./logo-badge";
import { cn } from "@/lib/utils";

/**
 * Logo do site: selo oficial (redesenhado em vetor a partir do Instagram
 * @ct.fisico) ao lado do nome. Se um arquivo oficial for enviado pelo painel
 * (Textos → Logo oficial), ele é usado no lugar do selo.
 */
export function Logo({ logoUrl, className }: { logoUrl?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3 leading-none", className)} aria-label="CT Físico – Centro de Treinamento">
      {logoUrl ? (
        <Image src={logoUrl} alt="" width={48} height={48} className="size-12 rounded-full object-contain" priority />
      ) : (
        <LogoBadge title={null} className="size-12" />
      )}
      <span aria-hidden className="flex flex-col">
        <span className="display text-[22px] text-white">CT Físico</span>
        <span className="sub mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-mute">Centro de Treinamento</span>
      </span>
    </span>
  );
}
