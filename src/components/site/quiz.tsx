"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarCheck, RotateCcw } from "lucide-react";
import type { Modality } from "@/lib/content/types";
import { waMessages } from "@/lib/whatsapp";
import { scheduleText } from "@/lib/modality";
import { track } from "@/lib/analytics-client";
import { Img as Image } from "./img";
import { WaLink } from "./wa-link";
import { WhatsappIcon, btn } from "./ui-bits";
import { cn } from "@/lib/utils";

/** Evento ouvido pelo formulário de agendamento para pré-selecionar a modalidade. */
export const PICK_MODALITY_EVENT = "ctf:pick-modality";

type Weights = Record<string, number>;
interface Option {
  id: string;
  label: string;
  weights: Weights;
  /** Só mostra a opção se esta modalidade estiver publicada (serviço confirmado). */
  requires?: string;
}
interface Question {
  id: string;
  title: string;
  options: Option[];
}

const CLASSES = ["funcional", "fitdance", "gap", "ritbox"];
const each = (slugs: string[], n: number): Weights => Object.fromEntries(slugs.map((s) => [s, n]));

/**
 * Perguntas e pesos por modalidade (slug). Só as modalidades publicadas
 * entram no resultado; slugs desconhecidos são ignorados.
 */
const QUESTIONS: Question[] = [
  {
    id: "objetivo",
    title: "Qual é o seu principal objetivo?",
    options: [
      { id: "forca", label: "Ganhar força e massa muscular", weights: { musculacao: 3, funcional: 1 } },
      { id: "folego", label: "Melhorar o fôlego e o condicionamento", weights: { funcional: 3, ritbox: 2, fitdance: 1 } },
      { id: "diversao", label: "Treinar me divertindo", weights: { fitdance: 3, ritbox: 2 } },
      { id: "inferiores", label: "Fortalecer glúteos, pernas e abdômen", weights: { gap: 3, musculacao: 1 } },
    ],
  },
  {
    id: "formato",
    title: "Como você prefere treinar?",
    options: [
      { id: "sozinho", label: "No meu ritmo, sem horário fixo", weights: { musculacao: 3 } },
      { id: "grupo", label: "Em grupo, com professor conduzindo", weights: each(CLASSES, 2) },
      { id: "individual", label: "Com acompanhamento individual", weights: { "personal-trainer": 4, musculacao: 1 }, requires: "personal-trainer" },
    ],
  },
  {
    id: "clima",
    title: "Que tipo de treino mais te anima?",
    options: [
      { id: "calma", label: "Progressivo, aprendendo com calma", weights: { musculacao: 2, gap: 1 } },
      { id: "musica", label: "Com música e energia lá em cima", weights: { fitdance: 3, ritbox: 1 } },
      { id: "variado", label: "Variado, cada dia um desafio", weights: { funcional: 3, ritbox: 1 } },
      { id: "luta", label: "Golpes e movimentos de luta", weights: { ritbox: 3 } },
    ],
  },
];

function rank(modalities: Modality[], answers: Option[]) {
  const score = (m: Modality) => answers.reduce((s, a) => s + (a.weights[m.slug] ?? 0), 0);
  return [...modalities].map((m) => ({ m, s: score(m) })).sort((a, b) => b.s - a.s || a.m.sort - b.m.sort);
}

export function Quiz({ modalities }: { modalities: Modality[] }) {
  const reduce = useReducedMotion();
  const [answers, setAnswers] = useState<Option[]>([]);
  const step = answers.length;
  const done = step >= QUESTIONS.length;
  if (modalities.length < 2) return null;

  const ranked = done ? rank(modalities, answers) : [];
  const best = ranked[0]?.m;
  const alt = ranked[1] && ranked[1].s > 0 ? ranked[1].m : undefined;
  const goal = answers[0]?.label ?? "";

  const choose = (o: Option) => {
    const next = [...answers, o];
    setAnswers(next);
    if (next.length === QUESTIONS.length) {
      const top = rank(modalities, next)[0]?.m;
      if (top) track("cta_click", `quiz-resultado-${top.slug}`);
    }
  };

  const schedule = (m: Modality) => {
    window.dispatchEvent(new CustomEvent(PICK_MODALITY_EVENT, { detail: m.name }));
    track("cta_click", `quiz-agendar-${m.slug}`);
    document.getElementById("agendar")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  const slide = reduce
    ? {}
    : { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 }, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section id="descubra" aria-labelledby="descubra-title" className="relative overflow-hidden bg-ink py-24 md:py-32">
      {/* faixa diagonal vermelha de fundo */}
      <div aria-hidden className="absolute -left-1/4 top-0 h-full w-[70%] -skew-x-12 bg-red-strong/95 md:w-[52%]" />
      <div className="container-site relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="text-white">
          <p className="sub text-sm font-semibold uppercase tracking-[0.25em] text-white/80">Teste rápido · 3 perguntas</p>
          <h2 id="descubra-title" className="display mt-4 text-[clamp(3rem,8vw,6rem)]">
            Qual treino combina com você?
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/90">
            Responda e veja por qual modalidade começar. É uma sugestão para orientar a conversa: a equipe da CT Físico ajuda você a escolher na visita.
          </p>
        </div>

        <div className="relative min-h-[27rem] border border-white/10 bg-coal p-6 shadow-2xl shadow-black/50 md:p-10">
          {/* progresso */}
          <div className="flex items-center justify-between gap-4">
            <span className="display text-2xl text-white" aria-hidden>
              {String(Math.min(step + 1, QUESTIONS.length)).padStart(2, "0")}
              <span className="text-white/35"> / {String(QUESTIONS.length).padStart(2, "0")}</span>
            </span>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setAnswers(done ? [] : answers.slice(0, -1))}
                className="sub inline-flex min-h-11 items-center gap-2 px-2 text-sm uppercase tracking-wider text-mute transition-colors hover:text-white"
              >
                {done ? <RotateCcw className="size-4" aria-hidden /> : <ArrowLeft className="size-4" aria-hidden />}
                {done ? "Refazer" : "Voltar"}
              </button>
            ) : null}
          </div>
          <div className="mt-4 h-1 bg-white/10" role="progressbar" aria-label="Progresso do teste" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={step}>
            <motion.div className="h-full bg-red" animate={{ width: `${(step / QUESTIONS.length) * 100}%` }} transition={{ duration: reduce ? 0 : 0.4 }} />
          </div>

          <div aria-live="polite" className="mt-8">
            <AnimatePresence mode="wait" initial={false}>
              {!done ? (
                <motion.fieldset key={QUESTIONS[step].id} {...slide}>
                  <legend className="display text-3xl text-white md:text-4xl">{QUESTIONS[step].title}</legend>
                  <div className="mt-6 grid gap-3">
                    {QUESTIONS[step].options.filter((o) => !o.requires || modalities.some((m) => m.slug === o.requires)).map((o, i) => (
                      <motion.button
                        key={o.id}
                        type="button"
                        onClick={() => choose(o)}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.12 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        className="group flex min-h-14 w-full items-center justify-between gap-4 border border-white/15 bg-white/[0.03] px-5 py-3 text-left text-[17px] text-white transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-red hover:bg-red/10 focus-visible:border-red active:translate-y-0"
                      >
                        <span className="flex items-center gap-4">
                          <span className="sub w-5 text-sm text-white/40" aria-hidden>
                            {String.fromCharCode(65 + i)}
                          </span>
                          {o.label}
                        </span>
                        <ArrowRight className="size-5 shrink-0 text-white/30 transition-[color,transform] group-hover:translate-x-1 group-hover:text-red" aria-hidden />
                      </motion.button>
                    ))}
                  </div>
                </motion.fieldset>
              ) : best ? (
                <motion.div key="result" {...slide}>
                  <p className="sub text-sm font-semibold uppercase tracking-[0.2em] text-red">Sugestão para começar</p>
                  <div className="mt-4 grid gap-6 sm:grid-cols-[10rem_1fr] sm:items-start">
                    <motion.div
                      className="relative aspect-square overflow-hidden bg-steel"
                      initial={reduce ? false : { scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Image src={best.imageUrl} alt={best.imageAlt} fill sizes="160px" className="object-cover" />
                    </motion.div>
                    <div>
                      <h3 className="display text-5xl text-white md:text-6xl">{best.name}</h3>
                      <p className="mt-3 leading-relaxed text-mute">{best.summary}</p>
                      <p className="mt-3 text-sm text-white/70">{scheduleText(best)}</p>
                      {alt ? (
                        <p className="mt-3 text-sm text-white/70">
                          Também combina com você: <strong className="font-semibold text-white">{alt.name}</strong>
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <button type="button" onClick={() => schedule(best)} className={cn(btn.base, btn.primary)}>
                      <CalendarCheck className="size-5" aria-hidden /> Agendar uma visita
                    </button>
                    <WaLink message={waMessages.quiz(best.name, goal)} label={`quiz-${best.slug}`} className={cn(btn.base, btn.ghost)}>
                      <WhatsappIcon className="size-5" /> Conversar no WhatsApp
                    </WaLink>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
