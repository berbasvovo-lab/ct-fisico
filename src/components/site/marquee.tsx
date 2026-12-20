"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { cityState } from "@/config/business";
import type { Modality } from "@/lib/content/types";

/** Velocidade base em % da largura de uma cópia por segundo. */
const BASE_SPEED = 2.4;

/**
 * Faixa contínua com as modalidades publicadas. Anda sozinha, acelera com a
 * velocidade da rolagem e inverte o sentido quando a pessoa rola para cima.
 * Pausa com o mouse em cima e fica parada com movimento reduzido.
 */
export function ModalityMarquee({ modalities }: { modalities: Modality[] }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const direction = useRef(1);
  const paused = useRef(false);
  // cada cópia ocupa 50% da trilha; enrola entre -50% e 0
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || paused.current) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    const move = direction.current * BASE_SPEED * (delta / 1000) * (1 + Math.abs(b));
    baseX.set(baseX.get() - move);
  });

  if (!modalities.length) return null;
  const words = [...modalities.map((m) => m.name), cityState];
  const run = Array.from({ length: Math.max(2, Math.ceil(10 / words.length)) }, () => words).flat();

  return (
    <div className="relative z-10 -my-6 overflow-hidden py-6" role="region" aria-label={`Modalidades: ${modalities.map((m) => m.name).join(", ")}`}>
      <div
        className="-mx-8 -rotate-1 overflow-hidden border-y-4 border-ink bg-brand-strong py-4 md:py-5"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
      >
        <motion.div aria-hidden className="flex w-max will-change-transform" style={{ x }}>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {run.map((w, i) => (
                <li key={`${copy}-${i}`} className="flex items-center">
                  <span className="display whitespace-nowrap px-6 text-3xl text-on-brand md:px-8 md:text-5xl">{w}</span>
                  <span className="size-3 rotate-45 bg-ink md:size-4" />
                </li>
              ))}
            </ul>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
