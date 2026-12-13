import { z } from "zod";
import { isValidBrPhone, normalizePhone } from "@/lib/whatsapp";

const phone = z
  .string()
  .trim()
  .refine(isValidBrPhone, "Informe um telefone com DDD, ex.: (14) 99999-9999.")
  .transform(normalizePhone);

const name = z.string().trim().min(2, "Informe seu nome.").max(120, "Nome muito longo.");

const attribution = {
  source: z.string().max(120).optional().default(""),
  medium: z.string().max(120).optional().default(""),
  campaign: z.string().max(120).optional().default(""),
};

export const trialSchema = z.object({
  name,
  phone,
  modality: z.string().trim().min(1, "Escolha a modalidade.").max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha uma data."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Escolha um horário."),
  consent: z.literal(true, { error: "É preciso aceitar para enviarmos sua solicitação." }),
  website: z.string().max(0).optional(), // honeypot
  ...attribution,
});
export type TrialInput = z.input<typeof trialSchema>;

export const leadSchema = z.object({
  kind: z.enum(["contact", "interest", "referral", "campaign"]).default("contact"),
  name,
  phone,
  email: z.union([z.literal(""), z.email("E-mail inválido.").max(160)]).optional().default(""),
  interest: z.string().max(120).optional().default(""),
  message: z.string().max(2000, "Mensagem muito longa.").optional().default(""),
  referredBy: z.string().max(120).optional().default(""),
  campaignSlug: z.string().max(120).optional().default(""),
  couponCode: z.string().max(40).optional().default(""),
  consent: z.literal(true, { error: "É preciso aceitar para enviarmos seus dados." }),
  website: z.string().max(0).optional(),
  ...attribution,
});
export type LeadInput = z.input<typeof leadSchema>;

export const trackSchema = z.object({
  event: z.enum(["page_view", "whatsapp_click", "plan_interest", "trial_request", "lead", "cta_click"]),
  label: z.string().max(120).default(""),
  path: z.string().max(300).default(""),
  sessionId: z.string().max(64).default(""),
  ...attribution,
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
