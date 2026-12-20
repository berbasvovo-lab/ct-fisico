"use client";

import { useClientValue } from "@/lib/use-client-value";
import { CalendarClock } from "lucide-react";
import type { Modality, OpeningHours, SpecialHours } from "@/lib/content/types";
import { WEEKDAYS, fmtPeriod, fmtTime, nowInSaoPaulo, periodsOf } from "@/lib/hours";
import { scheduleText } from "@/lib/modality";
import { OpenBadge } from "./open-status";
import { SectionHeading } from "./ui-bits";
import { cn } from "@/lib/utils";

export function Hours({ hours, specialHours, modalities }: { hours: OpeningHours[]; specialHours: SpecialHours[]; modalities: Modality[] }) {
  const today = useClientValue<number | null>(() => nowInSaoPaulo().weekday, null);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const upcoming = [...specialHours].sort((a, b) => a.date.localeCompare(b.date));
  const withSchedule = modalities.filter((m) => m.schedule.length || m.scheduleNote);

  return (
    <section id="horarios" aria-labelledby="horarios-title" className="bg-coal py-24 md:py-32">
      <div className="container-site grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading id="horarios-title" title="Horários" className="mb-6 md:mb-8" />
          <p className="sub mb-8 text-xl font-medium text-white">
            <OpenBadge hours={hours} special={specialHours} withCountdown />
          </p>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Horário de funcionamento por dia da semana (horário de Brasília)</caption>
            <tbody>
              {order.map((wd) => {
                const h = hours.find((x) => x.weekday === wd);
                const periods = periodsOf(h);
                const isToday = today === wd;
                return (
                  <tr key={wd} className={cn("border-b border-white/10", isToday && "bg-white/[0.04]")}>
                    <th scope="row" className={cn("py-4 pl-3 pr-4 font-normal", isToday ? "text-white" : "text-white/80")}>
                      <span className={cn(isToday && "border-l-4 border-brand pl-3 -ml-3")}>{WEEKDAYS[wd]}</span>
                      {isToday ? <span className="ml-2 text-sm text-mute">(hoje)</span> : null}
                    </th>
                    <td className={cn("py-4 pr-3 text-right display text-2xl normal-case", periods.length ? "text-white" : "text-mute")}>
                      {periods.length ? periods.map((p) => <span key={p.opens} className="block whitespace-nowrap sm:inline sm:[&+&]:ml-5">{fmtPeriod(p)}</span>) : "Fechado"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-mute">Horário de Brasília (America/Sao_Paulo).</p>
        </div>

        <div className="space-y-12">
          <div>
            <h3 className="sub flex items-center gap-2 text-lg font-semibold uppercase tracking-wide text-white">
              <CalendarClock className="size-5 text-brand" aria-hidden /> Feriados e horários especiais
            </h3>
            {upcoming.length ? (
              <ul className="mt-5 space-y-3">
                {upcoming.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-2 border-l-4 border-brand bg-ink px-5 py-4">
                    <span className="text-white">
                      {new Date(`${s.date}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
                      {s.note ? <span className="block text-sm text-mute">{s.note}</span> : null}
                    </span>
                    <span className="display text-xl normal-case text-white">{s.closed ? "Fechado" : `${fmtTime(s.opens)} – ${fmtTime(s.closes)}`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-mute">Nenhum horário especial programado. Em feriados, os avisos aparecem aqui e no topo do site.</p>
            )}
          </div>

          {withSchedule.length ? (
            <div>
              <h3 className="sub text-lg font-semibold uppercase tracking-wide text-white">Horários por modalidade</h3>
              <dl className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {withSchedule.map((m) => (
                  <div key={m.id} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                    <dt className="sub font-medium uppercase text-white">{m.name}</dt>
                    <dd className="text-mute">{scheduleText(m)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
