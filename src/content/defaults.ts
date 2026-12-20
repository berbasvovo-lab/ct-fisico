import { academia } from "@/config/academia";
import type { SiteContent, Weekday } from "@/lib/content/types";

/**
 * Conteúdo padrão do site (usado quando o Supabase não está configurado e como
 * base para o seed do banco). Não edite aqui: tudo vem de
 * `src/config/academia.ts`.
 */
const { textos, imagens, avaliacoes, convenios } = academia;

export const defaultContent: SiteContent = {
  source: "defaults",
  rating: {
    value: avaliacoes.google.nota,
    count: avaliacoes.google.total,
    checkedAt: avaliacoes.google.consultadoEm,
    source: "manual",
  },
  texts: {
    heroTitle: textos.heroTitulo,
    heroSubtitle: textos.heroSubtitulo,
    heroImageUrl: imagens.hero.src,
    heroImageAlt: imagens.hero.alt,
    aboutTitle: textos.sobreTitulo,
    aboutParagraphs: textos.sobreParagrafos,
    aboutImageUrl: imagens.sobre.src,
    aboutImageAlt: imagens.sobre.alt,
    aboutHighlights: textos.sobreDestaques,
    amenities: academia.comodidades,
    locationReferences: textos.referencias,
    parkingInfo: textos.estacionamento,
    trialClassOffered: textos.ofereceAulaExperimental,
    acceptsWellhub: convenios.wellhub,
    acceptsTotalPass: convenios.totalpass,
    logoUrl: "",
  },
  modalities: academia.modalidades,
  plans: academia.planos,
  teachers: academia.professores,
  gallery: academia.galeria,
  faqs: academia.perguntas,
  reviews: avaliacoes.depoimentos,
  hours: ([0, 1, 2, 3, 4, 5, 6] as Weekday[]).map((weekday) => {
    const [a, b] = academia.horarios[weekday];
    return {
      weekday,
      opens: a?.abre ?? "00:00",
      closes: a?.fecha ?? "00:00",
      opens2: b?.abre ?? null,
      closes2: b?.fecha ?? null,
      closed: !a,
    };
  }),
  specialHours: academia.horariosEspeciais,
  campaigns: [],
  posts: academia.blog,
  events: academia.eventos,
  announcements: [],
};
