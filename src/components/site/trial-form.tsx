"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PICK_MODALITY_EVENT } from "./quiz";
import { TrackedLink } from "./wa-link";
import { business, links } from "@/config/business";
import { useClientValue } from "@/lib/use-client-value";
import { CalendarCheck, CircleCheck, Pencil } from "lucide-react";
import type { Modality, OpeningHours, SpecialHours } from "@/lib/content/types";
import { trialSchema, fieldErrors } from "@/lib/schemas";
import { bookableTimes, hoursForDate, nowInSaoPaulo, addDays, WEEKDAYS } from "@/lib/hours";
import { formatPhone, waLink } from "@/lib/whatsapp";
import { getAttribution, track } from "@/lib/analytics-client";
import { ConsentCheck, Field, Honeypot, fieldClass } from "./form-fields";
import { SectionHeading, WhatsappIcon, btn } from "./ui-bits";
import { cn } from "@/lib/utils";

const VISIT = "Visita para conhecer a academia";

function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function fmtDateBR(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${d}/${m}/${y}`;
}

export function TrialSection({
  modalities,
  hours,
  specialHours,
  trialClassOffered,
}: {
  modalities: Modality[];
  hours: OpeningHours[];
  specialHours: SpecialHours[];
  trialClassOffered: boolean;
}) {
  const [step, setStep] = useState<"form" | "preview" | "sent">("form");
  const [form, setForm] = useState({ name: "", phone: "", modality: "", date: "", time: "", consent: false, website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const today = useClientValue(() => nowInSaoPaulo().isoDate, "");

  const options = [VISIT, ...modalities.map((m) => m.name)];
  const modality = modalities.find((m) => m.name === form.modality);
  const times = useMemo(
    () => (form.date && today ? bookableTimes(form.date, hours, specialHours, modality?.schedule ?? []) : []),
    [form.date, today, hours, specialHours, modality],
  );
  const dayInfo = form.date ? hoursForDate(form.date, hours, specialHours) : null;

  // Pré-seleciona a modalidade sugerida pelo teste "Qual treino combina com você?"
  useEffect(() => {
    const onPick = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      if (!modalities.some((m) => m.name === name)) return;
      setStep("form");
      setForm((f) => ({ ...f, modality: name, time: "" }));
      setErrors((er) => ({ ...er, modality: "" }));
    };
    window.addEventListener(PICK_MODALITY_EVENT, onPick);
    return () => window.removeEventListener(PICK_MODALITY_EVENT, onPick);
  }, [modalities]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v, ...(k === "date" || k === "modality" ? { time: "" } : {}) }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  // Só um hash fica na aba (nenhum dado pessoal em claro no navegador).
  const key = hash(`${form.phone.replace(/\D/g, "")}|${form.date}|${form.time}`);

  function validate() {
    const parsed = trialSchema.safeParse(form);
    const errs = parsed.success ? {} : fieldErrors(parsed.error);
    if (form.date && today && form.date < today) errs.date = "Escolha uma data a partir de hoje.";
    else if (form.date && dayInfo?.closed) errs.date = "A academia não abre nessa data. Escolha outro dia.";
    if (form.time && !times.includes(form.time)) errs.time = "Esse horário não está disponível nessa data.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  const message = [
    `Olá! Conheci a ${business.fullName} pelo site e gostaria de agendar:`,
    `• ${
      form.modality === VISIT
        ? "Visita para conhecer a academia"
        : trialClassOffered
          ? `Aula experimental de ${form.modality}`
          : `Visita para conhecer a modalidade ${form.modality}`
    }`,
    `• Data: ${form.date ? fmtDateBR(form.date) : ""}`,
    `• Horário: ${form.time}`,
    `• Nome: ${form.name.trim()}`,
    `• Telefone: ${formatPhone(form.phone)}`,
    "Aguardo a confirmação do horário. Obrigado!",
  ].join("\n");

  async function confirm() {
    if (sending) return;
    if (sessionStorage.getItem(`site_trial_${key}`)) {
      setDuplicate(true);
      setStep("sent");
      return;
    }
    setSending(true);
    // Abre o WhatsApp no mesmo clique (evita bloqueio de pop-up).
    window.open(waLink(message), "_blank", "noopener,noreferrer");
    track("trial_request", form.modality);
    try {
      const res = await fetch("/api/trial", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, ...getAttribution() }),
      });
      const data = (await res.json()) as { duplicate?: boolean };
      setDuplicate(Boolean(data.duplicate));
    } catch {
      /* o pedido já foi aberto no WhatsApp */
    }
    sessionStorage.setItem(`site_trial_${key}`, "1");
    setSending(false);
    setStep("sent");
  }

  const maxDate = today ? addDays(today, 60) : undefined;

  return (
    <section id="agendar" aria-labelledby="agendar-title" className="relative bg-brand-deep py-24 md:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-[repeating-linear-gradient(-14deg,transparent_0_22px,rgba(0,0,0,0.07)_22px_24px)] lg:block" />
      <div className="container-site relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading
            id="agendar-title"
            title={trialClassOffered ? "Agende sua aula experimental" : "Agende sua visita"}
            intro={
              trialClassOffered
                ? "Escolha a modalidade, o dia e o horário. Sua solicitação chega pronta no WhatsApp da recepção."
                : "Venha conhecer o espaço antes de se matricular. Escolha o dia e o horário e a solicitação chega pronta no WhatsApp da recepção."
            }
            className="[&_p]:text-white/90"
          />
          <ul className="space-y-4 text-white">
            <li className="flex gap-3">
              <CalendarCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
              Só aparecem dias e horários em que a academia está aberta.
            </li>
            <li className="flex gap-3">
              <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
              O horário depende de confirmação da recepção.
            </li>
          </ul>
          {trialClassOffered && links.trialAgenda ? (
            <p className="mt-8 text-white">
              Prefere marcar direto?{" "}
              <TrackedLink href={links.trialAgenda} target="_blank" rel="noopener noreferrer" label="agenda-online" className="font-semibold underline underline-offset-4">
                Use a agenda online da academia
              </TrackedLink>
              .
            </p>
          ) : null}
        </div>

        <div className="bg-ink p-6 shadow-[12px_12px_0_0_rgba(0,0,0,0.35)] md:p-9">
          {step === "form" ? (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (validate()) setStep("preview");
              }}
              className="relative grid gap-5 sm:grid-cols-2"
            >
              <Honeypot value={form.website} onChange={(v) => set("website", v)} />
              <Field id="t-name" label="Nome" error={errors.name} className="sm:col-span-2">
                <input
                  id="t-name"
                  autoComplete="name"
                  className={fieldClass}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "t-name-error" : undefined}
                />
              </Field>
              <Field id="t-phone" label="Telefone (WhatsApp)" error={errors.phone}>
                <input
                  id="t-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="(14) 99999-9999"
                  className={fieldClass}
                  value={form.phone}
                  onChange={(e) => set("phone", formatPhone(e.target.value))}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "t-phone-error" : undefined}
                />
              </Field>
              <Field id="t-modality" label={trialClassOffered ? "Modalidade de interesse" : "Interesse"} error={errors.modality}>
                <select
                  id="t-modality"
                  className={fieldClass}
                  value={form.modality}
                  onChange={(e) => set("modality", e.target.value)}
                  aria-invalid={Boolean(errors.modality)}
                >
                  <option value="">Selecione</option>
                  {options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="t-date" label="Data desejada" error={errors.date} hint={dayInfo?.special && dayInfo.note ? dayInfo.note : undefined}>
                <input
                  id="t-date"
                  type="date"
                  min={today || undefined}
                  max={maxDate}
                  className={cn(fieldClass, "[color-scheme:dark]")}
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "t-date-error" : undefined}
                />
              </Field>
              <Field
                id="t-time"
                label="Horário desejado"
                error={errors.time}
                hint={form.date && !times.length ? "Sem horários nessa data. Escolha outro dia." : undefined}
              >
                <select
                  id="t-time"
                  className={fieldClass}
                  value={form.time}
                  disabled={!form.date || !times.length}
                  onChange={(e) => set("time", e.target.value)}
                  aria-invalid={Boolean(errors.time)}
                >
                  <option value="">{form.date ? "Selecione" : "Escolha a data primeiro"}</option>
                  {times.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <ConsentCheck id="t-consent" checked={form.consent} onChange={(v) => set("consent", v)} error={errors.consent}>
                  Autorizo a {business.name} a usar meus dados para responder a esta solicitação, conforme a{" "}
                  <Link href="/politica-de-privacidade" className="text-white underline underline-offset-2">
                    Política de Privacidade
                  </Link>
                  .
                </ConsentCheck>
              </div>
              <button type="submit" className={cn(btn.base, btn.primary, "sm:col-span-2")}>
                Revisar solicitação
              </button>
            </form>
          ) : null}

          {step === "preview" ? (
            <div>
              <h3 className="display text-4xl text-white">Confira sua solicitação</h3>
              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {[
                  ["Interesse", form.modality],
                  ["Data", fmtDateBR(form.date)],
                  ["Horário", form.time],
                  ["Nome", form.name.trim()],
                  ["Telefone", formatPhone(form.phone)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3">
                    <dt className="text-mute">{k}</dt>
                    <dd className="text-right font-medium text-white">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-sm text-mute">
                Ao confirmar, o WhatsApp abre com a mensagem pronta. É só enviar. O horário depende da confirmação da recepção.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={confirm} disabled={sending} className={cn(btn.base, btn.primary, "flex-1")}>
                  <WhatsappIcon className="size-5" />
                  {sending ? "Enviando…" : "Confirmar e abrir WhatsApp"}
                </button>
                <button type="button" onClick={() => setStep("form")} className={cn(btn.base, btn.ghost)}>
                  <Pencil className="size-4" aria-hidden /> Editar
                </button>
              </div>
            </div>
          ) : null}

          {step === "sent" ? (
            <div role="status">
              <CircleCheck className="size-12 text-[#22c55e]" aria-hidden />
              <h3 className="display mt-4 text-4xl text-white">{duplicate ? "Já recebemos este pedido" : "Solicitação pronta"}</h3>
              <p className="mt-4 text-mute">
                {duplicate
                  ? "Você já enviou uma solicitação para essa data e horário. A recepção vai responder pelo WhatsApp."
                  : "Se a mensagem não foi enviada, toque no botão abaixo. A recepção confirma o horário pelo WhatsApp."}
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {!duplicate ? (
                  <a href={waLink(message)} target="_blank" rel="noopener noreferrer" className={cn(btn.base, btn.primary)}>
                    <WhatsappIcon className="size-5" /> Abrir WhatsApp novamente
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setForm({ name: "", phone: "", modality: "", date: "", time: "", consent: false, website: "" });
                    setDuplicate(false);
                    setStep("form");
                  }}
                  className={cn(btn.base, btn.ghost)}
                >
                  Nova solicitação
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
