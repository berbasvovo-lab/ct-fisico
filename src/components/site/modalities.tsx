"use client";

import { Img as Image } from "./img";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Clock, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Modality } from "@/lib/content/types";
import { academia } from "@/config/academia";
import { waMessages } from "@/lib/whatsapp";
import { scheduleText } from "@/lib/modality";
import { track } from "@/lib/analytics-client";
import { SectionHeading, WhatsappIcon, btn } from "./ui-bits";
import { WaLink } from "./wa-link";
import { Reveal, Tilt } from "./motion";
import { cn } from "@/lib/utils";

export function Modalities({ modalities }: { modalities: Modality[] }) {
  const [active, setActive] = useState<Modality | null>(null);
  if (!modalities.length) return null;
  // Com até 2 modalidades, os cartões dividem a largura; com mais, entra a grade de 3 colunas.
  const many = modalities.length > 2;

  return (
    <section id="modalidades" aria-labelledby="modalidades-title" className="bg-coal py-24 md:py-32">
      <div className="container-site">
        <SectionHeading
          id="modalidades-title"
          title="Modalidades"
          intro={academia.modalidadesIntro}
        />
        <ul className={cn("grid gap-4 sm:grid-cols-2", many && "lg:grid-cols-3")}>
          {modalities.map((m, i) => (
            <li key={m.id} className={cn(many && i === 0 && "sm:col-span-2 lg:col-span-1 lg:row-span-2")}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
              <Tilt className="h-full">
              <button
                type="button"
                onClick={() => {
                  setActive(m);
                  track("cta_click", `modalidade-${m.slug}`);
                }}
                className={cn("group relative block h-full w-full overflow-hidden bg-steel text-left", many ? "min-h-[22rem]" : "min-h-[24rem] lg:min-h-[32rem]")}
                aria-haspopup="dialog"
              >
                <Image
                  src={m.imageUrl}
                  alt={m.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-80 transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-60"
                />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                  <span>
                    <span className="display block text-4xl text-white md:text-5xl">{m.name}</span>
                    <span className="mt-2 block max-w-xs text-[15px] leading-snug text-white/80">{m.summary}</span>
                  </span>
                  <span className="grid size-11 shrink-0 place-items-center border border-white/30 text-white transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-on-brand">
                    <ArrowUpRight className="size-5" aria-hidden />
                  </span>
                </span>
              </button>
              </Tilt>
              </Reveal>
            </li>
          ))}
        </ul>
        {academia.imagensIlustrativas ? <p className="mt-4 text-xs text-mute">Imagens ilustrativas, usadas como demonstração.</p> : null}
      </div>

      <Dialog open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        {active ? (
          <DialogContent className="max-h-[92svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-none border border-white/10 bg-coal p-0 sm:max-w-2xl">
            <div className="relative aspect-[16/8] bg-steel">
              <Image src={active.imageUrl} alt={active.imageAlt} fill sizes="672px" className="object-cover" />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-coal to-transparent" />
            </div>
            <div className="space-y-6 p-6 md:p-8">
              <div>
                <DialogTitle className="display text-5xl text-white">{active.name}</DialogTitle>
                <DialogDescription className="mt-3 text-base leading-relaxed text-mute">{active.description}</DialogDescription>
              </div>
              <ModalityFacts m={active} />
              <div className="flex flex-col gap-3 sm:flex-row">
                <WaLink message={waMessages.modality(active.name)} label={`modalidade-${active.slug}`} className={cn(btn.base, btn.primary)}>
                  <WhatsappIcon className="size-5" /> Solicitar informações
                </WaLink>
                <Link href={`/modalidades/${active.slug}`} className={cn(btn.base, btn.ghost)}>
                  Ver página completa
                </Link>
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </section>
  );
}

export function ModalityFacts({ m }: { m: Modality }) {
  return (
    <div className="grid gap-6 border-y border-white/10 py-6 sm:grid-cols-2">
      <div>
        <h3 className="sub text-sm font-semibold uppercase tracking-wider text-white">Benefícios gerais</h3>
        <ul className="mt-3 space-y-1.5 text-mute">
          {m.benefits.map((b) => (
            <li key={b} className="flex gap-2">
              <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-brand" />
              {b}
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-5">
        <div>
          <h3 className="sub flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white">
            <Users className="size-4 text-brand" aria-hidden /> Para quem é
          </h3>
          <p className="mt-2 text-mute">{m.audience}</p>
        </div>
        <div>
          <h3 className="sub flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white">
            <Clock className="size-4 text-brand" aria-hidden /> Horários
          </h3>
          <p className="mt-2 text-mute">{scheduleText(m)}</p>
        </div>
      </div>
    </div>
  );
}
