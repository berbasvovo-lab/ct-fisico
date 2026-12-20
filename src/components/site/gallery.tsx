"use client";

import { Img as Image } from "./img";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Play, Rotate3d, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { GalleryCategory, GalleryItem } from "@/lib/content/types";
import { SectionHeading } from "./ui-bits";
import { cn } from "@/lib/utils";

export const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  fachada: "Fachada",
  recepcao: "Recepção",
  musculacao: "Musculação",
  equipamentos: "Equipamentos",
  cardio: "Cardio",
  vestiarios: "Vestiários",
  estacionamento: "Estacionamento",
  ambiente: "Ambiente",
};

const slideVariants = {
  enter: (d: number) => ({ x: d > 0 ? "60%" : "-60%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? "-60%" : "60%", opacity: 0 }),
};

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<GalleryCategory | "todas">("todas");
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const reduce = useReducedMotion();

  const categories = (Object.keys(CATEGORY_LABELS) as GalleryCategory[]).filter((c) => items.some((i) => i.category === c));
  const visible = filter === "todas" ? items : items.filter((i) => i.category === filter);
  const current = index !== null ? visible[index] : null;

  const go = useCallback(
    (d: 1 | -1) => {
      setDir(d);
      setIndex((i) => (i === null ? i : (i + d + visible.length) % visible.length));
    },
    [visible.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  if (!items.length) return null;
  const allIllustrative = items.every((i) => i.illustrative);

  return (
    <section id="estrutura" aria-labelledby="estrutura-title" className="bg-coal py-24 md:py-32">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="estrutura-title"
            title="Estrutura"
            intro={
              allIllustrative
                ? "Imagens ilustrativas enquanto as fotos oficiais da academia não são publicadas. Venha ver o espaço pessoalmente."
                : "Conheça o espaço da academia. Toque em uma foto para ampliar."
            }
            className="mb-0 md:mb-0"
          />
          {categories.length > 1 ? (
            <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
              {(["todas", ...categories] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => {
                    setFilter(c);
                    setIndex(null);
                  }}
                  className={cn(
                    "sub min-h-10 border px-4 text-sm font-medium uppercase tracking-wide transition-colors",
                    filter === c ? "border-brand bg-brand-strong text-on-brand" : "border-white/15 text-white/80 hover:border-white/50 hover:text-white",
                  )}
                >
                  {c === "todas" ? "Todas" : CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <ul className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[14rem] md:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item, i) => (
            <motion.li
              key={item.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={cn(i % 5 === 0 && "col-span-2 row-span-2")}
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group relative block size-full overflow-hidden bg-steel"
                aria-label={`Ampliar: ${item.alt}`}
              >
                {item.type === "image" || item.posterUrl ? (
                  <Image
                    src={item.type === "image" ? item.url : item.posterUrl}
                    alt={item.alt}
                    fill
                    sizes={i % 5 === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-white/60">
                    {item.type === "video" ? <Play className="size-10" aria-hidden /> : <Rotate3d className="size-10" aria-hidden />}
                  </span>
                )}
                <span className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/30" />
                <span className="absolute bottom-3 left-3 sub bg-ink/80 px-2 py-1 text-xs uppercase tracking-wider text-white">
                  {CATEGORY_LABELS[item.category]}
                </span>
                <span className="absolute right-3 top-3 grid size-9 place-items-center bg-ink/70 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {item.type === "video" ? <Play className="size-4" aria-hidden /> : item.type === "tour360" ? <Rotate3d className="size-4" aria-hidden /> : <Expand className="size-4" aria-hidden />}
                </span>
              </button>
            </motion.li>
          ))}
          </AnimatePresence>
        </ul>
      </div>

      <Dialog open={current !== null} onOpenChange={(o) => !o && setIndex(null)}>
        {current ? (
          <DialogContent
            showCloseButton={false}
            className="h-[100svh] w-screen max-w-none overflow-hidden rounded-none border-0 bg-ink/97 p-0 sm:max-w-none"
          >
            <DialogTitle className="sr-only">{current.alt}</DialogTitle>
            <div className="relative flex size-full items-center justify-center p-4 md:p-16">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={current.id}
                  custom={dir}
                  variants={reduce ? undefined : slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ x: { type: "spring", stiffness: 320, damping: 34 }, opacity: { duration: 0.2 } }}
                  // arrastar para os lados troca a foto (só imagens; vídeo e tour 360° têm controles próprios)
                  drag={current.type === "image" && visible.length > 1 && !reduce ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={(_, info) => {
                    // distância longa ou gesto rápido
                    const flick = Math.abs(info.offset.x) * Math.abs(info.velocity.x) > 25000;
                    if (info.offset.x < -80 || (flick && info.offset.x < 0)) go(1);
                    else if (info.offset.x > 80 || (flick && info.offset.x > 0)) go(-1);
                  }}
                  className="relative flex size-full touch-pan-y items-center justify-center"
                >
                  {current.type === "image" ? (
                    <Image src={current.url} alt={current.alt} fill sizes="100vw" className="pointer-events-none select-none object-contain" draggable={false} />
                  ) : current.type === "video" ? (
                    <video src={current.url} poster={current.posterUrl || undefined} controls playsInline className="max-h-full max-w-full" />
                  ) : (
                    <iframe src={current.url} title={current.alt} className="size-full border-0" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" loading="lazy" />
                  )}
                </motion.div>
              </AnimatePresence>
              <p className="absolute inset-x-0 bottom-4 text-center text-sm text-white/80">
                {current.alt}
                {current.illustrative ? " · imagem ilustrativa" : ""} · {(index ?? 0) + 1}/{visible.length}
              </p>
            </div>
            {visible.length > 1 ? (
              <>
                <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-ink/70 text-white hover:bg-brand-strong hover:text-on-brand md:left-6" aria-label="Foto anterior">
                  <ChevronLeft className="size-7" aria-hidden />
                </button>
                <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-ink/70 text-white hover:bg-brand-strong hover:text-on-brand md:right-6" aria-label="Próxima foto">
                  <ChevronRight className="size-7" aria-hidden />
                </button>
              </>
            ) : null}
            <DialogClose className="absolute right-3 top-3 grid size-12 place-items-center bg-ink/70 text-white hover:bg-brand-strong hover:text-on-brand" aria-label="Fechar">
              <X className="size-7" aria-hidden />
            </DialogClose>
          </DialogContent>
        ) : null}
      </Dialog>
    </section>
  );
}
