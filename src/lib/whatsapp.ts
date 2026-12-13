import { business } from "@/config/business";

export const waLink = (message: string) =>
  `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;

const intro = "Olá! Conheci a CT Físico pelo site";

export const waMessages = {
  general: `${intro} e gostaria de mais informações.`,
  plans: `${intro} e gostaria de conhecer os planos disponíveis. Poderiam me passar as informações?`,
  price: `${intro} e gostaria de saber o valor da mensalidade.`,
  trial: `${intro} e gostaria de agendar uma visita para conhecer a academia.`,
  hours: `${intro} e gostaria de saber os horários de funcionamento e das aulas.`,
  modalities: `${intro} e gostaria de conhecer as modalidades.`,
  reception: `${intro} e gostaria de falar com a recepção.`,
  faq: `${intro} e tenho uma dúvida:`,
  visit: `${intro} e gostaria de conhecer o espaço pessoalmente.`,
  plan: (planName: string) =>
    `${intro} e gostaria de saber mais sobre o plano ${planName.toLowerCase()}. Poderiam me passar as informações?`,
  modality: (name: string) => `${intro} e gostaria de informações sobre ${name}: horários e valores.`,
  quiz: (suggested: string, goal: string) =>
    `${intro}. Fiz o teste "Qual treino combina com você?" e a sugestão foi ${suggested} (meu objetivo: ${goal.toLowerCase()}). Gostaria de saber horários e como começar.`,
  campaign: (title: string, coupon?: string) =>
    `${intro} e vi a campanha "${title}".${coupon ? ` Cupom: ${coupon}.` : ""} Gostaria de mais informações.`,
};

export const quickOptions = [
  { id: "plans", label: "Conhecer planos", message: waMessages.plans },
  { id: "price", label: "Consultar mensalidade", message: waMessages.price },
  { id: "trial", label: "Agendar uma visita", message: waMessages.trial },
  { id: "hours", label: "Saber horários", message: waMessages.hours },
  { id: "modalities", label: "Conhecer modalidades", message: waMessages.modalities },
  { id: "reception", label: "Falar com a recepção", message: waMessages.reception },
] as const;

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
