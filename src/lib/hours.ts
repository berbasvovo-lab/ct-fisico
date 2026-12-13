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
  return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
};

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(isoDate: string): Weekday {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay() as Weekday;
}

/** Intervalo de funcionamento de uma data, considerando horários especiais. */
export function hoursForDate(isoDate: string, hours: OpeningHours[], special: SpecialHours[]) {
  const sp = special.find((s) => s.date === isoDate);
  if (sp) return { closed: sp.closed, opens: sp.opens, closes: sp.closes, note: sp.note, special: true };
  const h = hours.find((x) => x.weekday === weekdayOf(isoDate));
  if (!h) return { closed: true, opens: "00:00", closes: "00:00", note: "", special: false };
  return { closed: h.closed, opens: h.opens, closes: h.closes, note: "", special: false };
}

export interface OpenStatus {
  open: boolean;
  /** Texto curto: "Aberto até 22h" / "Fechado · abre amanhã às 5h". */
  label: string;
  /** Minutos até a próxima mudança (abrir ou fechar). */
  minutesUntilChange: number | null;
  nextOpen: { isoDate: string; time: string } | null;
}

export function openStatus(hours: OpeningHours[], special: SpecialHours[], date = new Date()): OpenStatus {
  const now = nowInSaoPaulo(date);
  const today = hoursForDate(now.isoDate, hours, special);
  if (!today.closed) {
    const o = toMinutes(today.opens);
    const c = toMinutes(today.closes);
    if (now.minutes >= o && now.minutes < c) {
      return { open: true, label: `Aberto até ${fmtTime(today.closes)}`, minutesUntilChange: c - now.minutes, nextOpen: null };
    }
    if (now.minutes < o) {
      return {
        open: false,
        label: `Fechado · abre hoje às ${fmtTime(today.opens)}`,
        minutesUntilChange: o - now.minutes,
        nextOpen: { isoDate: now.isoDate, time: today.opens },
      };
    }
  }
  for (let i = 1; i <= 14; i++) {
    const d = addDays(now.isoDate, i);
    const h = hoursForDate(d, hours, special);
    if (!h.closed) {
      const mins = i * 1440 - now.minutes + toMinutes(h.opens);
      const when = i === 1 ? "amanhã" : WEEKDAYS[weekdayOf(d)].toLowerCase().replace("-feira", "");
      return {
        open: false,
        label: `Fechado · abre ${when} às ${fmtTime(h.opens)}`,
        minutesUntilChange: mins,
        nextOpen: { isoDate: d, time: h.opens },
      };
    }
  }
  return { open: false, label: "Fechado", minutesUntilChange: null, nextOpen: null };
}

/** Agrupa dias consecutivos com o mesmo horário: ["Seg a sex · 5h–22h", "Sáb · 9h–12h"]. */
export function summarizeHours(hours: OpeningHours[]) {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
  const groups: { days: Weekday[]; text: string }[] = [];
  for (const wd of order) {
    const h = hours.find((x) => x.weekday === wd);
    if (!h || h.closed) continue;
    const text = `${fmtTime(h.opens)}–${fmtTime(h.closes)}`;
    const last = groups[groups.length - 1];
    const prevWd = last ? last.days[last.days.length - 1] : null;
    const consecutive = prevWd !== null && order.indexOf(wd) === order.indexOf(prevWd) + 1;
    if (last && last.text === text && consecutive) last.days.push(wd);
    else groups.push({ days: [wd], text });
  }
  return groups.map((g) => {
    const first = WEEKDAYS_SHORT[g.days[0]];
    const label = g.days.length > 1 ? `${first} a ${WEEKDAYS_SHORT[g.days[g.days.length - 1]].toLowerCase()}` : first;
    return { label, time: g.text };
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
 * A última opção fica 1h antes do fechamento.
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
  const open = toMinutes(day.opens);
  const close = toMinutes(day.closes);

  // Modalidade com turmas cadastradas → só os inícios das turmas do dia.
  // Sem turmas → de 30 em 30 min, até 1h antes de fechar.
  const candidates = modalitySchedule.length
    ? modalitySchedule.filter((s) => s.weekday === weekdayOf(isoDate)).map((s) => toMinutes(s.start))
    : Array.from({ length: Math.max(0, Math.floor((close - 60 - open) / 30) + 1) }, (_, i) => open + i * 30);

  const slots = candidates
    .filter((t) => t >= open && t < close)
    .filter((t) => !(isoDate === now.isoDate && t <= now.minutes + 60))
    .map((t) => `${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  return [...new Set(slots)].sort();
}
