import { academia } from "@/config/academia";
import { business } from "@/config/business";

export const waLink = (message: string) =>
  `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;

const m = academia.mensagens;
const intro = `Olá! Conheci a ${business.fullName} pelo site`;

export const waMessages = {
  general: m.geral,
  plans: m.planos,
  enroll: m.matricula,
  visit: m.visita,
  trial: m.aulaExperimental,
  wellhub: m.convenio,
  faq: `${intro} e tenho uma dúvida:`,
  plan: (planName: string) => `${m.matricula} Plano de interesse: ${planName}.`,
  modality: (name: string) => `${intro} e gostaria de informações sobre ${name}.`,
  quiz: (suggested: string, goal: string) =>
    `${intro}. Fiz o teste "Qual treino combina com você?" e a sugestão foi ${suggested} (meu objetivo: ${goal.toLowerCase()}). Como faço para começar?`,
  campaign: (title: string, coupon?: string) =>
    `${intro} e vi a campanha "${title}".${coupon ? ` Cupom: ${coupon}.` : ""} Gostaria de mais informações.`,
};

export const quickOptions = [
  { id: "general", label: "Saber mais sobre a academia", message: waMessages.general },
  { id: "plans", label: "Planos e mensalidades", message: waMessages.plans },
  { id: "enroll", label: "Quero me matricular", message: waMessages.enroll },
  { id: "visit", label: "Conhecer a estrutura", message: waMessages.visit },
  { id: "trial", label: "Aula experimental", message: waMessages.trial },
  ...(academia.convenios.wellhub ? [{ id: "wellhub", label: "Treinar pelo Wellhub", message: waMessages.wellhub }] : []),
];

/** Só dígitos, com DDI 55 removido se presente. */
export function normalizePhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  return d;
}

export const isValidBrPhone = (raw: string) => /^[1-9]{2}9?\d{8}$/.test(normalizePhone(raw));

export function formatPhone(raw: string) {
  const d = normalizePhone(raw).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
