"use client";

import { Fragment, useRef, type ReactNode } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, ChevronRight, Clock, Dumbbell, Star } from "lucide-react";
import { Img as Image } from "./img";
import { track } from "@/lib/analytics-client";
import { CountUp } from "./motion";
import type { SiteContent } from "@/lib/content/types";
import { academia } from "@/config/academia";
import { business } from "@/config/business";
import { waMessages } from "@/lib/whatsapp";
import { summarizeHours } from "@/lib/hours";
import { OpenBadge } from "./open-status";
import { TrackedLink, WaLink } from "./wa-link";
import { Stars, WhatsappIcon, btn } from "./ui-bits";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Abertura em palco: título grande, atleta no centro dentro do anel da
 * marca e cartões com dados reais (Google, modalidades, horário, aberto agora)
 * que entram saindo do atleta e respondem ao mouse em profundidades diferentes.
 */
export function Hero({ content }: { content: SiteContent }) {
  const { texts, rating, modalities, hours, specialHours } = content;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const inView = useInView(ref, { amount: 0.2 });
  const hoursSummary = summarizeHours(hours);

  // Mouse → profundidade (só com mouse; toque e movimento reduzido ficam parados)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 });
  const photoX = useTransform(sx, (v) => v * -14);
  const photoY = useTransform(sy, (v) => v * -8);

  // Saída pela rolagem: o atleta se aproxima e o título sobe
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-30%"]);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const fade = (delay: number) =>
    ({
      initial: reduce ? false : { opacity: 0, y: 18 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.8, delay, ease: EASE },
    }) as const;

  return (
    <section
      ref={ref}
      id="inicio"
      aria-labelledby="hero-title"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink pt-24 md:pt-28"
    >
      {/* Luz de palco */}
      <motion.div
        aria-hidden
        initial={reduce ? false : { opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
        className="pointer-events-none absolute left-1/2 top-[30%] -z-10 aspect-square w-[min(110vh,140vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.05),transparent)]"
      />

      {/* Nome do bairro e da cidade nas laterais */}
      <motion.p
        aria-hidden
        {...fade(1.2)}
        className="sub pointer-events-none absolute left-[3vw] top-1/2 hidden -translate-y-1/2 rotate-180 text-xs uppercase tracking-[0.6em] text-white/35 [writing-mode:vertical-rl] xl:block"
      >
        {business.address.city} · {business.address.state}
      </motion.p>
      <motion.p
        aria-hidden
        {...fade(1.2)}
        className="sub pointer-events-none absolute right-[3vw] top-1/2 hidden -translate-y-1/2 text-xs uppercase tracking-[0.6em] text-white/35 [writing-mode:vertical-rl] xl:block"
      >
        {business.address.neighborhood}
      </motion.p>

      <motion.div style={{ y: titleY }} className="container-site relative z-0 text-center">
        <h1
          id="hero-title"
          className="display mx-auto max-w-[17ch] text-balance text-[clamp(3rem,8.4vw,8.75rem)] text-white"
        >
          <HeroTitle text={texts.heroTitle} reduce={reduce} />
        </h1>
      </motion.div>

      {/* Palco: anel da marca, atleta e cartões */}
      <motion.div
        style={{ scale: stageScale }}
        className="relative z-10 mx-auto -mt-[4vh] h-[min(62svh,560px)] w-full max-w-[72rem] origin-bottom md:h-[min(66svh,640px)] lg:-mt-[13vh] lg:h-[74svh] lg:max-h-[760px]"
      >
        <BrandRing reduce={reduce} />

        <motion.div style={{ x: photoX, y: photoY }} className="absolute inset-y-0 left-1/2 aspect-[15/16] h-full -translate-x-1/2">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 70, filter: "blur(14px) brightness(0.2)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px) brightness(1)" }}
            transition={{ duration: 1.3, delay: 0.25, ease: EASE }}
            className="relative size-full [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent_17%,#000_28%),radial-gradient(ellipse_56%_62%_at_50%_45%,#000_55%,transparent_100%)]"
          >
            <Image
              src={texts.heroImageUrl}
              alt={texts.heroImageAlt}
              fill
              priority
              fetchPriority="high"
              sizes="(min-width: 1024px) 760px, 90vw"
              className="object-cover object-top contrast-[1.15] grayscale"
            />
          </motion.div>
        </motion.div>

        <FloatCard side="left" className="left-[3%] top-[56%] sm:left-[10%] md:top-[14%] lg:left-[14%]" rotate={-9} depth={26} delay={1.0} sx={sx} sy={sy} active={inView} reduce={reduce} icon={<Star className="size-5 fill-current" />} label="Google">
          <CountUp value={rating.value} decimals={1} className="display text-3xl leading-none md:text-5xl" />
        </FloatCard>

        <FloatCard side="right" className="right-[3%] top-[64%] sm:right-[10%] md:top-[18%] lg:right-[14%]" rotate={8} depth={32} delay={1.08} sx={sx} sy={sy} active={inView} reduce={reduce} icon={<Dumbbell className="size-5" />} label="Modalidades">
          <span className="display text-3xl leading-none md:text-5xl">{modalities.length}</span>
        </FloatCard>

        {hoursSummary[0] ? (
          <FloatCard side="left" className="left-[6%] top-[50%] hidden md:block lg:left-[10%] lg:top-[47%]" rotate={7} depth={20} delay={1.16} sx={sx} sy={sy} active={inView} reduce={reduce} icon={<Clock className="size-5" />} label={hoursSummary[0].label}>
            <span className="display block text-2xl leading-[1.1]">
              {hoursSummary[0].periods.map((p) => (
                <span key={p} className="block">{p}</span>
              ))}
            </span>
          </FloatCard>
        ) : null}

        <FloatCard side="right" className="right-[4%] top-[54%] hidden md:block lg:right-[9%] lg:top-[44%] xl:top-[51%]" rotate={-7} depth={24} delay={1.24} sx={sx} sy={sy} active={inView} reduce={reduce} label="Agora">
          <OpenBadge stacked hours={hours} special={specialHours} className="sub text-lg font-semibold uppercase tracking-wide" />
        </FloatCard>

        {/* Luz de palco por cima, em "screen": clareia foto e fundo por igual, sem recorte */}
        <motion.div
          aria-hidden
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
          className="pointer-events-none absolute left-1/2 top-[45%] aspect-square h-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.09),transparent)] mix-blend-screen"
        />

        {/* Base escura para o texto de baixo ler bem sobre a foto */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink via-ink/80 to-transparent" />
      </motion.div>

      {/* Rodapé da abertura */}
      <div className="container-site relative z-20 -mt-16 flex flex-col gap-8 pb-10 md:-mt-24 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
        <motion.div {...fade(1.3)} className="max-w-sm">
          <p className="text-base leading-relaxed text-white/80 md:text-lg">{texts.heroSubtitle}</p>
          <p className="mt-4 flex items-center gap-3 text-sm text-white">
            <Stars value={rating.value} className="text-base" />
            <span>
              <strong className="font-semibold">{rating.value.toLocaleString("pt-BR")}</strong>
              <span className="text-mute"> · {rating.count} avaliações no Google</span>
            </span>
          </p>
        </motion.div>

        <motion.div {...fade(1.4)} className="flex flex-col gap-3 lg:items-end lg:pr-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:*:whitespace-nowrap lg:justify-end">
            <TrackedLink href="#agendar" label="hero-conhecer" className={cn(btn.base, btn.primary, "gap-3 px-7")}>
              {academia.textos.heroBotaoConhecer}
              <Chevrons reduce={reduce} />
            </TrackedLink>
            <TrackedLink href="#planos" label="hero-planos" className={cn(btn.base, btn.ghost)}>
              {academia.textos.heroBotaoPlanos}
            </TrackedLink>
            <WaLink message={waMessages.general} label="hero" className={cn(btn.base, btn.ghost)}>
              <WhatsappIcon className="size-5" />
              {academia.textos.heroBotaoWhatsapp}
            </WaLink>
          </div>
          <a
            href="#descubra"
            onClick={() => track("cta_click", "hero-quiz")}
            className="group inline-flex min-h-11 w-fit items-center gap-2 text-[15px] text-white/75 transition-colors hover:text-white"
          >
            Não sabe por onde começar?
            <span className="font-semibold text-white underline decoration-brand decoration-2 underline-offset-4">Faça o teste</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/** Título palavra por palavra; a última palavra leva a cor da marca. */
function HeroTitle({ text, reduce }: { text: string; reduce: boolean }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Fragment key={`${w}-${i}`}>
            <span className="-mt-[0.2em] inline-block overflow-hidden pb-[0.08em] pt-[0.2em] align-bottom">
              <motion.span
                className={cn("inline-block", i === words.length - 1 && "text-brand")}
                initial={reduce ? false : { y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: EASE }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}

/** O anel do perfil da academia se desenha atrás do atleta. */
function BrandRing({ reduce }: { reduce: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute left-1/2 top-[6%] aspect-square h-[82%] -translate-x-1/2 -rotate-90">
      <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.25" />
      <motion.circle
        cx="50"
        cy="50"
        r="49"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="0.5"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.6, delay: 0.1, ease: EASE }}
      />
    </svg>
  );
}

function FloatCard({
  side,
  className,
  rotate,
  depth,
  delay,
  sx,
  sy,
  active,
  reduce,
  icon,
  label,
  children,
}: {
  side: "left" | "right";
  className?: string;
  rotate: number;
  depth: number;
  delay: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  active: boolean;
  reduce: boolean;
  icon?: ReactNode;
  label: string;
  children: ReactNode;
}) {
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth * 0.7);
  return (
    <motion.div style={{ x, y }} className={cn("absolute z-10", className)}>
      {/* Sai de trás do atleta e gira até a posição */}
      <motion.div
        initial={reduce ? false : { opacity: 0, x: side === "left" ? 120 : -120, scale: 0.6, rotate: 0 }}
        animate={{ opacity: 1, x: 0, scale: 1, rotate }}
        transition={{ type: "spring", stiffness: 90, damping: 16, delay }}
      >
        <motion.div
          animate={reduce || !active ? { y: 0 } : { y: [0, -9, 0] }}
          transition={reduce || !active ? { duration: 0.3 } : { duration: 4 + depth / 10, repeat: Infinity, ease: "easeInOut" }}
          className="min-w-28 border border-white/10 bg-coal/95 px-3.5 py-3 text-white shadow-[0_24px_40px_-16px_rgba(0,0,0,0.9)] md:min-w-40 md:px-5 md:py-4"
        >
          <span className="sub flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-mute">
            {icon ? <span className="text-brand">{icon}</span> : null}
            {label}
          </span>
          <span className="mt-2 block">{children}</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Três setas que acendem em sequência no botão principal. */
function Chevrons({ reduce }: { reduce: boolean }) {
  return (
    <span aria-hidden className="flex -space-x-2.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
          className="inline-flex"
        >
          <ChevronRight className="size-4" strokeWidth={3} />
        </motion.span>
      ))}
    </span>
  );
}
