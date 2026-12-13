import type { FieldDef } from "./resources";
import type { TimeSlot, Weekday } from "@/lib/content/types";

const DAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

/** Valor do banco → texto do formulário. */
export function toFormValue(field: FieldDef, v: unknown): string | boolean {
  switch (field.type) {
    case "boolean":
      return Boolean(v);
    case "price":
      return typeof v === "number" ? (v / 100).toFixed(2).replace(".", ",") : "";
    case "list":
      return Array.isArray(v) ? v.join("\n") : "";
    case "schedule":
      return Array.isArray(v) ? (v as TimeSlot[]).map((s) => `${DAYS[s.weekday]} ${s.start}-${s.end}`).join("\n") : "";
    case "time":
      return typeof v === "string" ? v.slice(0, 5) : "";
    case "datetime": {
      if (typeof v !== "string" || !v) return "";
      const d = new Date(v);
      const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
      const g = (t: string) => p.find((x) => x.type === t)?.value;
      return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
    }
    default:
      return v === null || v === undefined ? "" : String(v);
  }
}

export class FieldError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

/** Texto do formulário → valor do banco (com validação). */
export function fromFormValue(field: FieldDef, raw: unknown): unknown {
  if (field.type === "boolean") return raw === true || raw === "true" || raw === "on";
  const s = typeof raw === "string" ? raw.trim() : raw === null || raw === undefined ? "" : String(raw);
  if (field.required && !s) throw new FieldError(field.name, `Preencha “${field.label}”.`);
  if (s.length > 20000) throw new FieldError(field.name, "Texto muito longo.");

  switch (field.type) {
    case "number": {
      if (!s) return field.name === "sort" ? 0 : null;
      const n = Number(s.replace(",", "."));
      if (!Number.isFinite(n)) throw new FieldError(field.name, "Número inválido.");
      if (field.name === "rating" && (n < 1 || n > 5)) throw new FieldError(field.name, "A nota vai de 1 a 5.");
      return Math.round(n);
    }
    case "price": {
      if (!s) return null;
      const n = Number(s.replace(/[R$\s.]/g, "").replace(",", "."));
      if (!Number.isFinite(n) || n < 0) throw new FieldError(field.name, "Valor inválido. Ex.: 99,90");
      return Math.round(n * 100);
    }
    case "list":
      return s.split("\n").map((x) => x.trim()).filter(Boolean);
    case "schedule": {
      if (!s) return [];
      return s.split("\n").filter((l) => l.trim()).map((line) => {
        const m = line.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/^(dom|seg|ter|qua|qui|sex|sab)\w*\s+(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/);
        if (!m) throw new FieldError(field.name, `Linha inválida: “${line}”. Use o formato “seg 07:00-08:00”.`);
        const pad = (x: string) => x.padStart(2, "0");
        return { weekday: DAYS.indexOf(m[1]) as Weekday, start: `${pad(m[2])}:${m[3]}`, end: `${pad(m[4])}:${m[5]}` };
      });
    }
    case "select":
      if (!s) return null;
      if (field.options && !field.options.some((o) => o.value === s)) throw new FieldError(field.name, "Opção inválida.");
      return s;
    case "date":
      if (!s) return null;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new FieldError(field.name, "Data inválida.");
      return s;
    case "time":
      if (!s) return "00:00";
      if (!/^\d{2}:\d{2}$/.test(s)) throw new FieldError(field.name, "Horário inválido.");
      return s;
    case "datetime":
      if (!s) return null;
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) throw new FieldError(field.name, "Data e hora inválidas.");
      return `${s}:00-03:00`; // horário de Brasília
    case "image":
    case "text":
      if (field.name === "slug" && s && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) throw new FieldError(field.name, "Use só letras minúsculas, números e hífens.");
      if ((field.type === "image" || field.name.endsWith("_url")) && s && !/^(https:\/\/|\/)/.test(s)) throw new FieldError(field.name, "O link deve começar com https:// ou /.");
      return s;
    default:
      return s;
  }
}
