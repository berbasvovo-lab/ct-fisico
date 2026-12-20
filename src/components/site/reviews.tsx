"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { Review, SiteContent } from "@/lib/content/types";
import { academia } from "@/config/academia";
import { links } from "@/config/business";
import { Stars, btn } from "./ui-bits";
import { TrackedLink } from "./wa-link";
import { cn } from "@/lib/utils";

export function Reviews({ rating, reviews }: { rating: SiteContent["rating"]; reviews: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  const { wellhub } = academia.avaliacoes;
  const checked = new Date(`${rating.checkedAt}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <section id="avaliacoes" aria-labelledby="avaliacoes-title" className="overflow-hidden bg-ink py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <h2 id="avaliacoes-title" className="display text-[clamp(2.75rem,7vw,5.5rem)] text-white">
            Avaliações
          </h2>
          <div className="mt-10 flex items-end gap-5">
            <span className="display text-[clamp(6rem,14vw,10rem)] leading-[0.8] text-white">
              {rating.value.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
            </span>
            <div className="pb-2">
              <Stars value={rating.value} className="text-2xl" />
              <p className="mt-2 text-white">{rating.count} avaliações no Google</p>
              <p className="text-sm text-mute">Consultado em {checked}</p>
            </div>
          </div>
          {wellhub ? (
            <a
              href={links.wellhub}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 flex w-fit items-center gap-4 border border-white/10 bg-coal px-5 py-4 text-white transition-colors hover:border-white/40"
            >
              <span className="display text-4xl leading-none">{wellhub.nota.toLocaleString("pt-BR")}</span>
              <span className="text-sm">
                <Stars value={wellhub.nota} className="text-base" />
                <span className="mt-0.5 block">{wellhub.total} avaliações no Wellhub</span>
              </span>
            </a>
          ) : null}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <TrackedLink href={links.reviews} target="_blank" rel="noopener noreferrer" label="ver-avaliacoes" className={cn(btn.base, btn.light)}>
              Ver avaliações no Google <ExternalLink className="size-4" aria-hidden />
            </TrackedLink>
            <TrackedLink href={links.writeReview} target="_blank" rel="noopener noreferrer" label="avaliar" className={cn(btn.base, btn.ghost)}>
              Avaliar a academia
            </TrackedLink>
          </div>
        </div>

        {reviews.length ? (
          <div className="min-w-0">
            <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none]" aria-label="Comentários de alunos">
              {reviews.map((r) => (
                <li key={r.id} className="w-[85%] shrink-0 snap-start border border-white/10 bg-coal p-7 sm:w-[60%] lg:w-[48%]">
                  <Stars value={r.rating} className="text-lg" />
                  <blockquote className="mt-4 text-lg leading-relaxed text-white/90">
                    <p className="line-clamp-[8]">“{r.text}”</p>
                  </blockquote>
                  <p className="mt-5 sub font-medium uppercase tracking-wide text-white">{r.author}</p>
                  {r.sourceUrl ? (
                    <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-mute underline underline-offset-2 hover:text-white">
                      Publicada no Google
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            {reviews.length > 1 ? (
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => scroll(-1)} className="grid size-12 place-items-center border border-white/20 text-white hover:border-brand hover:bg-brand-strong hover:text-on-brand" aria-label="Avaliação anterior">
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button type="button" onClick={() => scroll(1)} className="grid size-12 place-items-center border border-white/20 text-white hover:border-brand hover:bg-brand-strong hover:text-on-brand" aria-label="Próxima avaliação">
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-col justify-center border-l-4 border-brand pl-6 md:pl-10">
            <p className="display text-3xl text-white md:text-4xl">Leia o que os alunos dizem, direto no Google.</p>
            <p className="mt-4 max-w-lg text-mute">
              Os comentários ficam na ficha da academia no Google Maps, com o nome de quem avaliou.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
