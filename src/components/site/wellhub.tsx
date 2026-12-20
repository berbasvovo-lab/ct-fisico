import { Check, ExternalLink } from "lucide-react";
import { academia } from "@/config/academia";
import { links } from "@/config/business";
import { waMessages } from "@/lib/whatsapp";
import { Reveal } from "./motion";
import { Stars, SectionHeading, WhatsappIcon, btn } from "./ui-bits";
import { TrackedLink, WaLink } from "./wa-link";
import { cn } from "@/lib/utils";

/** Destaque da parceria com o Wellhub. Só aparece quando o convênio está confirmado. */
export function Wellhub({ accepted }: { accepted: boolean | null }) {
  if (!accepted) return null;
  const { convenios, avaliacoes } = academia;
  const r = avaliacoes.wellhub;

  return (
    <section id="wellhub" aria-labelledby="wellhub-title" className="bg-coal py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-20">
        <div>
          <SectionHeading id="wellhub-title" title={convenios.wellhubTitulo} intro={convenios.wellhubTexto} className="mb-8 md:mb-10" />
          <div className="flex flex-col gap-3 sm:flex-row">
            <WaLink message={waMessages.wellhub} label="wellhub" className={cn(btn.base, btn.primary)}>
              <WhatsappIcon className="size-5" /> Perguntar sobre o convênio
            </WaLink>
            <TrackedLink href={links.wellhub} target="_blank" rel="noopener noreferrer" label="wellhub-pagina" className={cn(btn.base, btn.ghost)}>
              Ver no Wellhub <ExternalLink className="size-4" aria-hidden />
            </TrackedLink>
          </div>
        </div>
        <Reveal className="border border-white/10 bg-ink p-7 md:p-9">
          {r ? (
            <div className="flex items-end gap-5 border-b border-white/10 pb-7">
              <span className="display text-7xl leading-[0.8] text-white">{r.nota.toLocaleString("pt-BR")}</span>
              <div>
                <Stars value={r.nota} className="text-xl" />
                <p className="mt-1 text-white">{r.total} avaliações no Wellhub</p>
              </div>
            </div>
          ) : null}
          <ul className={cn("space-y-4 text-white", r && "pt-7")}>
            {convenios.wellhubItens.map((i) => (
              <li key={i} className="flex gap-3">
                <Check className="mt-1 size-4 shrink-0 text-brand" aria-hidden /> {i}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
