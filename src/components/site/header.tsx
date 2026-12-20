"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { business } from "@/config/business";
import { Logo } from "./logo";
import { TrackedLink } from "./wa-link";
import { btn } from "./ui-bits";
import { cn } from "@/lib/utils";

import type { NavItem } from "@/lib/nav";
export type { NavItem };

const ease = [0.22, 1, 0.36, 1] as const;

/** Seção visível no momento (para destacar o item do menu). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");
  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      // faixa no meio da tela: a seção que passa por ela é a ativa
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

export function Header({ nav, logoUrl, top }: { nav: NavItem[]; logoUrl?: string; top?: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  // Esconde ao rolar para baixo e volta ao rolar para cima (mais espaço para o conteúdo no celular).
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    if (y < 120) setHidden(false);
    else if (y > prev + 6) setHidden(true);
    else if (y < prev - 6) setHidden(false);
  });

  const ids = nav.map((n) => n.href.split("#")[1]).filter(Boolean) as string[];
  const active = useActiveSection(ids);
  const isHidden = hidden && !open && !reduce;

  return (
    <motion.header
      initial={false}
      animate={{ y: isHidden ? "-100%" : "0%" }}
      transition={{ duration: 0.35, ease }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled ? "border-b border-white/10 bg-ink/90 backdrop-blur-md" : "border-b border-transparent bg-gradient-to-b from-ink/80 to-transparent",
      )}
    >
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
        Pular para o conteúdo
      </a>
      {top}
      <div className="container-site flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="shrink-0" aria-label={`${business.name} — página inicial`}>
          <Logo logoUrl={logoUrl} />
        </Link>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const isActive = active !== null && item.href.endsWith(`#${active}`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "sub relative block px-2.5 py-2 text-[14px] font-medium uppercase tracking-wide transition-colors hover:text-white",
                      isActive ? "text-white" : "text-white/75",
                    )}
                  >
                    {item.label}
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-x-2.5 bottom-0.5 h-0.5 bg-brand"
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <TrackedLink href="/#agendar" label="header-matricula" className={cn(btn.base, btn.primary, "hidden min-h-11 px-5 sm:inline-flex")}>
            Quero me matricular
          </TrackedLink>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="grid size-11 place-items-center text-white xl:hidden" aria-label="Abrir menu">
              <Menu className="size-7" aria-hidden />
            </SheetTrigger>
            <SheetContent side="right" showCloseButton={false} className="w-full max-w-sm border-l border-white/10 bg-ink p-0">
              <div className="flex h-[4.5rem] items-center justify-between border-b border-white/10 px-6">
                <SheetTitle className="sub text-sm uppercase tracking-widest text-mute">Menu</SheetTitle>
                <SheetClose className="grid size-11 place-items-center text-white" aria-label="Fechar menu">
                  <X className="size-7" aria-hidden />
                </SheetClose>
              </div>
              <nav aria-label="Menu móvel" className="flex-1 overflow-y-auto px-6 py-4">
                <motion.ul
                  initial={reduce ? false : "hidden"}
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } } }}
                >
                  {nav.map((item) => {
                    const isActive = active !== null && item.href.endsWith(`#${active}`);
                    return (
                      <motion.li
                        key={item.href}
                        className="border-b border-white/10"
                        variants={{ hidden: { opacity: 0, x: 32 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease } } }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={isActive ? "location" : undefined}
                          className={cn("display flex items-center justify-between py-3.5 text-3xl transition-colors hover:text-brand", isActive ? "text-brand" : "text-white")}
                        >
                          {item.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </nav>
              <div className="border-t border-white/10 p-6">
                <TrackedLink href="/#agendar" label="menu-matricula" onClick={() => setOpen(false)} className={cn(btn.base, btn.primary, "w-full")}>
                  Quero me matricular
                </TrackedLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* progresso de leitura da página */}
      <motion.div aria-hidden style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand" />
    </motion.header>
  );
}
