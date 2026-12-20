"use client";

import { CalendarCheck, MapPin } from "lucide-react";
import { links } from "@/config/business";
import { waMessages } from "@/lib/whatsapp";
import { TrackedLink, WaLink } from "./wa-link";
import { WhatsappIcon } from "./ui-bits";

/** Barra inferior fixa no celular: WhatsApp, localização e agendamento. */
export function MobileBar() {
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[12px] font-medium uppercase tracking-wide sub";
  return (
    <nav aria-label="Acesso rápido" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <WaLink message={waMessages.general} label="barra-whatsapp" className={`${item} text-white`}>
        <WhatsappIcon className="size-6 text-[#25d366]" />
        WhatsApp
      </WaLink>
      <TrackedLink href={links.directions} target="_blank" rel="noopener noreferrer" label="barra-localizacao" className={`${item} text-white`}>
        <MapPin className="size-6" aria-hidden />
        Como chegar
      </TrackedLink>
      <TrackedLink href="/#agendar" label="barra-agendar" className={`${item} bg-brand-strong text-on-brand`}>
        <CalendarCheck className="size-6" aria-hidden />
        Agendar
      </TrackedLink>
    </nav>
  );
}
