import { Img as Image } from "./img";
import { AmenityIcon } from "./amenity-icon";
import { academia } from "@/config/academia";
import type { SiteContent } from "@/lib/content/types";
import { TrackedLink } from "./wa-link";
import { btn } from "./ui-bits";
import { cn } from "@/lib/utils";

export function About({ content }: { content: SiteContent }) {
  const { texts } = content;
  return (
    <section id="sobre" aria-labelledby="sobre-title" className="relative bg-ink py-24 md:py-32">
      <div className="container-site grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div className="relative">
          <div aria-hidden className="absolute -left-4 -top-4 h-2/3 w-2/3 bg-brand md:-left-6 md:-top-6" />
          <div className="relative aspect-[4/5] overflow-hidden bg-coal">
            <Image src={texts.aboutImageUrl} alt={texts.aboutImageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          {academia.imagensIlustrativas ? <p className="mt-3 text-xs text-mute">{academia.imagensAviso}</p> : null}
        </div>

        <div>
          <h2 id="sobre-title" className="display text-[clamp(2.75rem,6vw,5rem)] text-white">
            {texts.aboutTitle}
          </h2>
          <div className="mt-7 space-y-5 text-lg leading-relaxed text-mute">
            {texts.aboutParagraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          {texts.aboutHighlights.length > 0 ? (
            <dl className="mt-10 grid gap-x-8 gap-y-6 border-t border-white/10 pt-8 sm:grid-cols-2">
              {texts.aboutHighlights.map((h) => (
                <div key={h.title}>
                  <dt className="sub text-lg font-semibold uppercase text-white">{h.title}</dt>
                  <dd className="mt-1 text-mute">{h.text}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {texts.amenities.length > 0 ? (
            <ul className="mt-8 grid gap-x-6 gap-y-3 border-t border-white/10 pt-8 sm:grid-cols-2" aria-label="Estrutura disponível">
              {texts.amenities.map((a) => (
                <li key={a.label} className="flex items-center gap-2 text-white">
                  <AmenityIcon name={a.icon} className="size-5 text-brand" /> {a.label}
                </li>
              ))}
            </ul>
          ) : null}

          <TrackedLink href="#agendar" label="sobre-conhecer" className={cn(btn.base, btn.primary, "mt-10")}>
            Venha conhecer nosso espaço
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
