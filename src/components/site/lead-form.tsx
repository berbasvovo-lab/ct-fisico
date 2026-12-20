"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { business } from "@/config/business";
import { leadSchema, fieldErrors } from "@/lib/schemas";
import { formatPhone, waLink } from "@/lib/whatsapp";
import { getAttribution, track } from "@/lib/analytics-client";
import { ConsentCheck, Field, Honeypot, fieldClass } from "./form-fields";
import { WhatsappIcon, btn } from "./ui-bits";
import { cn } from "@/lib/utils";

type Kind = "contact" | "interest" | "referral" | "campaign";

interface Props {
  kind: Kind;
  interests?: string[];
  campaignSlug?: string;
  campaignTitle?: string;
  defaultCoupon?: string;
  submitLabel?: string;
}

/** Mensagem de WhatsApp oferecida após o envio, conforme o tipo de formulário. */
function buildMessage(kind: Kind, d: { interest: string; message: string; referredBy: string; coupon: string; campaignTitle: string }) {
  const intro = `Olá! Conheci a ${business.fullName} pelo site e deixei meu contato.`;
  const extra = d.message ? ` ${d.message}` : "";
  if (kind === "referral") return `Olá! Fui indicado(a) para a ${business.name}${d.referredBy ? ` por ${d.referredBy}` : ""} e gostaria de mais informações.${extra}`;
  if (kind === "campaign") return `Olá! Vi a campanha "${d.campaignTitle}" no site da ${business.name}.${d.coupon ? ` Cupom: ${d.coupon}.` : ""} Gostaria de mais informações.${extra}`;
  return `${intro}${d.interest ? ` Tenho interesse em ${d.interest}.` : ""}${extra}`;
}

const empty = { name: "", phone: "", email: "", interest: "", message: "", referredBy: "", couponCode: "", consent: false, website: "" };

export function LeadForm({ kind, interests = [], campaignSlug = "", campaignTitle = "", defaultCoupon = "", submitLabel = "Enviar" }: Props) {
  const [form, setForm] = useState({ ...empty, couponCode: defaultCoupon });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [stored, setStored] = useState(false);
  const [couponValid, setCouponValid] = useState<boolean | null>(null);
  const id = (f: string) => `${kind}-${f}`;

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    const payload = { ...form, kind, campaignSlug, ...getAttribution() };
    const parsed = leadSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json()) as { ok: boolean; stored?: boolean; couponValid?: boolean | null; errors?: Record<string, string> };
      if (!data.ok) {
        setErrors(data.errors ?? { form: "Não foi possível enviar. Tente pelo WhatsApp." });
        setState("idle");
        return;
      }
      setStored(Boolean(data.stored));
      setCouponValid(data.couponValid ?? null);
    } catch {
      setStored(false);
    }
    track("lead", kind === "campaign" ? `campanha-${campaignSlug}` : kind);
    setState("done");
  }

  const wa = buildMessage(kind, {
    interest: form.interest,
    message: form.message.trim(),
    referredBy: form.referredBy.trim(),
    coupon: form.couponCode.trim().toUpperCase(),
    campaignTitle,
  });

  if (state === "done") {
    return (
      <div role="status" className="py-4">
        <CircleCheck className="size-12 text-[#22c55e]" aria-hidden />
        <p className="display mt-4 text-4xl text-white">{stored ? "Recebemos seus dados" : "Falta só um passo"}</p>
        <p className="mt-3 text-mute">
          {stored
            ? `A equipe da ${business.name} vai entrar em contato. Se preferir, fale agora pelo WhatsApp.`
            : "Para garantir o atendimento, envie sua mensagem pelo WhatsApp."}
          {couponValid === false ? " O cupom informado não é válido ou expirou." : ""}
        </p>
        {wa ? (
          <a href={waLink(wa)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", `lead-${kind}`)} className={cn(btn.base, btn.primary, "mt-6")}>
            <WhatsappIcon className="size-5" /> Continuar no WhatsApp
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot value={form.website} onChange={(v) => set("website", v)} />
      <Field id={id("name")} label="Nome" error={errors.name}>
        <input id={id("name")} autoComplete="name" className={fieldClass} value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={Boolean(errors.name)} />
      </Field>
      <Field id={id("phone")} label="Telefone (WhatsApp)" error={errors.phone}>
        <input
          id={id("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(14) 99999-9999"
          className={fieldClass}
          value={form.phone}
          onChange={(e) => set("phone", formatPhone(e.target.value))}
          aria-invalid={Boolean(errors.phone)}
        />
      </Field>
      <Field id={id("email")} label="E-mail (opcional)" error={errors.email} className={kind === "referral" ? "" : "sm:col-span-2"}>
        <input id={id("email")} type="email" autoComplete="email" className={fieldClass} value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={Boolean(errors.email)} />
      </Field>
      {kind === "referral" ? (
        <Field id={id("ref")} label="Quem indicou você" error={errors.referredBy} hint="Nome do aluno que fez a indicação.">
          <input id={id("ref")} className={fieldClass} value={form.referredBy} onChange={(e) => set("referredBy", e.target.value)} />
        </Field>
      ) : null}
      {interests.length ? (
        <Field id={id("interest")} label="Interesse" error={errors.interest} className="sm:col-span-2">
          <select id={id("interest")} className={fieldClass} value={form.interest} onChange={(e) => set("interest", e.target.value)}>
            <option value="">Selecione (opcional)</option>
            {interests.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      {kind === "campaign" ? (
        <Field id={id("coupon")} label="Cupom (se tiver)" error={errors.couponCode} className="sm:col-span-2">
          <input id={id("coupon")} className={cn(fieldClass, "uppercase")} value={form.couponCode} onChange={(e) => set("couponCode", e.target.value)} />
        </Field>
      ) : null}
      <Field id={id("message")} label="Mensagem (opcional)" error={errors.message} className="sm:col-span-2">
        <textarea id={id("message")} rows={4} className={cn(fieldClass, "py-3")} value={form.message} onChange={(e) => set("message", e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <ConsentCheck id={id("consent")} checked={form.consent} onChange={(v) => set("consent", v)} error={errors.consent}>
          Autorizo a {business.name} a entrar em contato comigo e a guardar estes dados para isso, conforme a{" "}
          <Link href="/politica-de-privacidade" className="text-white underline underline-offset-2">
            Política de Privacidade
          </Link>
          . Posso pedir a exclusão a qualquer momento.
        </ConsentCheck>
      </div>
      {errors.form ? (
        <p className="text-sm text-[#ff8a8e] sm:col-span-2" role="alert">
          {errors.form}
        </p>
      ) : null}
      <button type="submit" disabled={state === "sending"} className={cn(btn.base, btn.primary, "sm:col-span-2")}>
        {state === "sending" ? "Enviando…" : submitLabel}
      </button>
    </form>
  );
}
