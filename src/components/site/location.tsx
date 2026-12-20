"use client";

import { useState } from "react";
import { Car, MapPin, Navigation, Phone } from "lucide-react";
import { business, fullAddress, links } from "@/config/business";
import { SectionHeading, btn } from "./ui-bits";
import { TrackedLink } from "./wa-link";
import { cn } from "@/lib/utils";

export function Location({ references, parkingInfo }: { references: string[]; parkingInfo: string }) {
  const [showMap, setShowMap] = useState(false);
  return (
    <section id="localizacao" aria-labelledby="localizacao-title" className="bg-ink py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading id="localizacao-title" title="Localização" />
          <address className="not-italic">
            <p className="flex gap-3 text-xl leading-relaxed text-white">
              <MapPin className="mt-1 size-6 shrink-0 text-brand" aria-hidden />
              <span>
                {business.address.street}
                <br />
                {business.address.neighborhood} · {business.address.city} – {business.address.state}
                <br />
                CEP {business.address.postalCode}
              </span>
            </p>
            <p className="mt-5 flex gap-3 text-lg text-white">
              <Phone className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
              <a href={links.tel} className="underline-offset-4 hover:underline">
                {business.phoneDisplay}
              </a>
            </p>
          </address>

          {parkingInfo ? (
            <p className="mt-5 flex gap-3 text-mute">
              <Car className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden /> {parkingInfo}
            </p>
          ) : null}
          {references.length ? (
            <div className="mt-6">
              <h3 className="sub text-sm font-semibold uppercase tracking-wider text-white">Pontos de referência</h3>
              <ul className="mt-2 list-inside list-disc text-mute">
                {references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <TrackedLink href={links.directions} target="_blank" rel="noopener noreferrer" label="como-chegar" className={cn(btn.base, btn.primary, "sm:col-span-2")}>
              <Navigation className="size-5" aria-hidden /> Como chegar
            </TrackedLink>
            <TrackedLink href={links.maps} target="_blank" rel="noopener noreferrer" label="google-maps" className={cn(btn.base, btn.ghost)}>
              Abrir no Google Maps
            </TrackedLink>
            <TrackedLink href={links.waze} target="_blank" rel="noopener noreferrer" label="waze" className={cn(btn.base, btn.ghost)}>
              Abrir no Waze
            </TrackedLink>
          </div>
        </div>

        <div className="relative min-h-[22rem] overflow-hidden border border-white/10 bg-coal lg:min-h-[30rem]">
          {showMap ? (
            <iframe
              src={links.mapEmbed}
              title={`Mapa: ${fullAddress}`}
              className="absolute inset-0 size-full border-0 grayscale-[0.4]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowMap(true)}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_center,#262626_0,#171717_70%)] p-6 text-center"
            >
              <span className="grid size-16 place-items-center rounded-full bg-brand-strong text-on-brand transition-transform group-hover:scale-110">
                <MapPin className="size-8" aria-hidden />
              </span>
              <span className="display text-3xl text-white">Ver mapa interativo</span>
              <span className="max-w-sm text-sm text-mute">O mapa é carregado do Google Maps quando você toca aqui.</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
