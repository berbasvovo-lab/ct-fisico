"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { quickOptions } from "@/lib/whatsapp";
import { business } from "@/config/business";
import { WhatsappIcon } from "./ui-bits";
import { WaLink } from "./wa-link";

/** Botão flutuante com atalhos de mensagem pronta. */
export function WhatsappFab() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [nudge, setNudge] = useState(false);

  // Um único "toque" de atenção depois de alguns segundos na página (não repete).
  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => setNudge(true), 9000);
    const off = window.setTimeout(() => setNudge(false), 10200);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(off);
    };
  }, [reduce]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!panelRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    panelRef.current?.querySelector("a")?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div className="fixed bottom-24 right-4 z-40 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id="wa-panel"
            role="dialog"
            aria-label="Atalhos de WhatsApp"
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-[4.5rem] right-0 w-[min(20rem,calc(100vw-2rem))] origin-bottom-right border border-white/10 bg-coal shadow-2xl"
          >
            <div className="bg-[#0b6b3a] px-5 py-4">
              <p className="sub text-lg font-semibold uppercase text-white">{business.name}</p>
              <p className="text-sm text-white/85">Escolha o assunto. A mensagem já vai pronta.</p>
            </div>
            <motion.ul
              className="p-2"
              initial={reduce ? false : "hidden"}
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } } }}
            >
              {quickOptions.map((o) => (
                <motion.li key={o.id} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.25 } } }}>
                  <WaLink
                    message={o.message}
                    label={`fab-${o.id}`}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center justify-between gap-3 px-3 text-[15px] text-white transition-colors hover:bg-white/5 focus-visible:bg-white/5"
                  >
                    {o.label}
                    <span aria-hidden className="text-mute">›</span>
                  </WaLink>
                </motion.li>
              ))}
            </motion.ul>
            <p className="border-t border-white/10 px-5 py-3 text-xs text-mute">{business.phoneDisplay}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setNudge(false);
        }}
        aria-expanded={open}
        aria-controls="wa-panel"
        aria-label={open ? "Fechar atalhos de WhatsApp" : "Falar pelo WhatsApp"}
        initial={reduce ? false : { scale: 0, opacity: 0 }}
        animate={nudge ? { scale: [1, 1.14, 0.96, 1.08, 1], rotate: [0, -10, 8, -4, 0], opacity: 1 } : { scale: 1, rotate: 0, opacity: 1 }}
        transition={nudge ? { duration: 0.9, ease: "easeInOut" } : { type: "spring", stiffness: 380, damping: 22, delay: reduce ? 0 : 0.8 }}
        whileHover={reduce ? undefined : { scale: 1.06 }}
        whileTap={reduce ? undefined : { scale: 0.92 }}
        className="relative grid size-16 place-items-center rounded-full bg-[#1f9d55] text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={open ? "x" : "wa"}
            initial={reduce ? false : { rotate: -90, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { rotate: 90, scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="grid place-items-center"
          >
            {open ? <X className="size-7" aria-hidden /> : <WhatsappIcon className="size-8" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
