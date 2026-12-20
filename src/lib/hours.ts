import type { OpeningHours, SpecialHours, TimeSlot, Weekday } from "@/lib/content/types";

export const TZ = "America/Sao_Paulo";
export const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"] as const;
export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

/** Data/hora "de parede" em São Paulo, independente do fuso do visitante. */
export function nowInSaoPaulo(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")) as Weekday;
  return {
    isoDate: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
    weekday: wd,
  };
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

export const fmtTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":");
  return m === "00" ? `${h.padStart(2, "0")}h` : `${h.padStart(2, "0")}h${m}`;
};

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(isoDate: string): Weekday {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay() as Weekday;
}

export interface Period {
  opens: string;
  closes: string;
}

/** Períodos de um dia da semana, em ordem. Fechado = lista vazia. */
export function periodsOf(h: OpeningHours | undefined): Period[] {
  if (!h || h.closed) return [];
  const list: Period[] = [{ opens: h.opens, closes: h.closes }];
  if (h.opens2 && h.closes2) list.push({ opens: h.opens2, closes: h.closes2 });
  return list.sort((a, b) => a.opens.localeCompare(b.opens));
}

export const fmtPeriod = (p: Period) => `${fmtTime(p.opens)}–${fmtTime(p.closes)}`;

/** Funcionamento de uma data, considerando horários especiais. */
export function hoursForDate(isoDate: string, hours: OpeningHours[], special: SpecialHours[]) {
  const sp = special.find((s) => s.date === isoDate);
  if (sp) {
    const periods: Period[] = sp.closed ? [] : [{ opens: sp.opens, closes: sp.closes }];
    return { closed: !periods.length, periods, note: sp.note, special: true };
  }
  const periods = periodsOf(hours.find((x) => x.weekday === weekdayOf(isoDate)));
  return { closed: !periods.length, periods, note: "", special: false };
}

export interface OpenStatus {
  open: boolean;
  /** "Aberto agora" ou "Fechado agora". */
  state: string;
  /** Próxima mudança: "Fecha às 21h", "Reabre às 16h", "Abre às 06h", "Abre amanhã às 08h". */
  next: string;
  /** Texto completo: "Fechado agora · Reabre às 16h". */
  label: string;
  /** Minutos até a próxima mudança (abrir ou fechar). */
  minutesUntilChange: number | null;
  nextOpen: { isoDate: string; time: string } | null;
}

export function openStatus(hours: OpeningHours[], special: SpecialHours[], date = new Date()): OpenStatus {
  const now = nowInSaoPaulo(date);
  const make = (open: boolean, next: string, mins: number | null, nextOpen: OpenStatus["nextOpen"]): OpenStatus => {
    const state = open ? "Aberto agora" : "Fechado agora";
    return { open, state, next, label: next ? `${state} · ${next}` : state, minutesUntilChange: mins, nextOpen };
  };

  const { periods } = hoursForDate(now.isoDate, hours, special);
  for (const [i, p] of periods.entries()) {
    const o = toMinutes(p.opens);
    const c = toMinutes(p.closes);
    if (now.minutes >= o && now.minutes < c) return make(true, `Fecha às ${fmtTime(p.closes)}`, c - now.minutes, null);
    if (now.minutes < o) {
      // i > 0: já abriu hoje e está no intervalo entre os turnos
      return make(false, `${i > 0 ? "Reabre" : "Abre"} às ${fmtTime(p.opens)}`, o - now.minutes, { isoDate: now.isoDate, time: p.opens });
    }
  }
  for (let i = 1; i <= 14; i++) {
    const d = addDays(now.isoDate, i);
    const first = hoursForDate(d, hours, special).periods[0];
    if (!first) continue;
    const mins = i * 1440 - now.minutes + toMinutes(first.opens);
    const when = i === 1 ? "amanhã" : i < 7 ? WEEKDAYS[weekdayOf(d)].toLowerCase().replace("-feira", "") : `em ${d.slice(8)}/${d.slice(5, 7)}`;
    return make(false, `Abre ${when} às ${fmtTime(first.opens)}`, mins, { isoDate: d, time: first.opens });
  }
  return make(false, "", null, null);
}

/** Agrupa dias consecutivos com o mesmo horário: [{ label: "Seg a sex", periods: ["06h–10h", "16h–21h"] }]. */
export function summarizeHours(hours: OpeningHours[]) {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
  const groups: { days: Weekday[]; periods: string[] }[] = [];
  for (const wd of order) {
    const periods = periodsOf(hours.find((x) => x.weekday === wd)).map(fmtPeriod);
    if (!periods.length) continue;
    const last = groups[groups.length - 1];
    const prevWd = last ? last.days[last.days.length - 1] : null;
    const consecutive = prevWd !== null && order.indexOf(wd) === order.indexOf(prevWd) + 1;
    if (last && last.periods.join() === periods.join() && consecutive) last.days.push(wd);
    else groups.push({ days: [wd], periods });
  }
  return groups.map((g) => {
    const first = WEEKDAYS_SHORT[g.days[0]];
    const label = g.days.length > 1 ? `${first} a ${WEEKDAYS_SHORT[g.days[g.days.length - 1]].toLowerCase()}` : first;
    return { label, periods: g.periods, time: g.periods.join(" e ") };
  });
}

export function fmtDuration(mins: number) {
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}min`;
  return `${m}min`;
}

/**
 * Horários disponíveis (de 30 em 30 min) para agendar visita numa data,
 * respeitando o funcionamento e, se houver, os horários da modalidade.
 * A última opção de cada período fica 1h antes do fechamento.
 */
export function bookableTimes(
  isoDate: string,
  hours: OpeningHours[],
  special: SpecialHours[],
  modalitySchedule: TimeSlot[] = [],
  now = nowInSaoPaulo(),
): string[] {
  const day = hoursForDate(isoDate, hours, special);
  if (day.closed || isoDate < now.isoDate) return [];
  const pad = (n: number) => String(n).padStart(2, "0");
  const ranges = day.periods.map((p) => ({ open: toMinutes(p.opens), close: toMinutes(p.closes) }));

  // Modalidade com turmas cadastradas → só os inícios das turmas do dia.
  // Sem turmas → de 30 em 30 min, até 1h antes de fechar.
  const candidates = modalitySchedule.length
    ? modalitySchedule.filter((s) => s.weekday === weekdayOf(isoDate)).map((s) => toMinutes(s.start))
    : ranges.flatMap(({ open, close }) =>
        Array.from({ length: Math.max(0, Math.floor((close - 60 - open) / 30) + 1) }, (_, i) => open + i * 30),
      );

  const slots = candidates
    .filter((t) => ranges.some((r) => t >= r.open && t < r.close))
    .filter((t) => !(isoDate === now.isoDate && t <= now.minutes + 60))
    .map((t) => `${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  return [...new Set(slots)].sort();
}
