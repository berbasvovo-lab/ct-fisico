"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq as FaqItem } from "@/lib/content/types";
import { waMessages } from "@/lib/whatsapp";
import { SectionHeading, WhatsappIcon, btn } from "./ui-bits";
import { WaLink } from "./wa-link";
import { cn } from "@/lib/utils";

export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <section id="duvidas" aria-labelledby="duvidas-title" className="bg-coal py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeading id="duvidas-title" title="Perguntas frequentes" intro="Não encontrou sua dúvida? A recepção responde pelo WhatsApp." />
          <WaLink message={waMessages.faq} label="faq" className={cn(btn.base, btn.primary)}>
            <WhatsappIcon className="size-5" /> Tirar outras dúvidas pelo WhatsApp
          </WaLink>
        </div>
        {faqs.length ? (
          <Accordion className="border-t border-white/10">
            {faqs.map((f) => (
              <AccordionItem key={f.id} value={f.id} className="border-b border-white/10">
                <AccordionTrigger className="py-6 text-left sub text-lg font-medium text-white hover:no-underline md:text-xl">
                  {f.question}
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-mute">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : null}
      </div>
    </section>
  );
}
