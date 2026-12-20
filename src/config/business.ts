import { academia } from "./academia";

/**
 * Atalhos usados pelos componentes. Não há dados aqui: tudo vem de
 * `src/config/academia.ts`.
 */
export const business = {
  name: academia.nomeCurto,
  fullName: academia.nome,
  tagline: academia.assinatura,
  otherNames: academia.outrosNomes,
  segment: academia.segmento,
  fileId: academia.identificador,
  phoneDisplay: academia.telefone.exibicao,
  phoneE164: academia.telefone.e164,
  whatsappNumber: academia.whatsapp,
  instagramUrl: academia.redes.instagram.url,
  instagramHandle: academia.redes.instagram.usuario,
  facebookUrl: academia.redes.facebook.url,
  address: {
    street: academia.endereco.rua,
    neighborhood: academia.endereco.bairro,
    city: academia.endereco.cidade,
    state: academia.endereco.uf,
    postalCode: academia.endereco.cep,
    country: academia.endereco.pais,
  },
  geo: academia.coordenadas,
  timezone: academia.fusoHorario,
  google: {
    rating: academia.avaliacoes.google.nota,
    reviewCount: academia.avaliacoes.google.total,
    checkedAt: academia.avaliacoes.google.consultadoEm,
    cid: academia.avaliacoes.google.cid,
    /** Preencha com o Place ID (ChIJ...) para o link direto "Avaliar". */
    placeId: process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID ?? "",
  },
};

/** "Marília – SP" */
export const cityState = `${business.address.city} – ${business.address.state}`;

/**
 * Endereço do site, nesta ordem: NEXT_PUBLIC_SITE_URL, domínio de produção da
 * Vercel (automático no deploy) ou o servidor local.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const fullAddress = `${business.address.street} – ${business.address.neighborhood}, ${cityState}, ${business.address.postalCode}`;

const { lat, lng } = business.geo;
const listing = `https://www.google.com/maps?cid=${business.google.cid}`;

export const links = {
  maps: academia.links.googleMaps,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
  mapEmbed: `https://www.google.com/maps?q=${encodeURIComponent(academia.links.buscaMapa)}&z=17&output=embed`,
  /** Ficha exata da academia no Google (avaliações). */
  listing,
  reviews: listing,
  writeReview: business.google.placeId ? `https://search.google.com/local/writereview?placeid=${business.google.placeId}` : listing,
  tel: `tel:${business.phoneE164}`,
  wellhub: academia.convenios.wellhubUrl,
  buyOnline: academia.links.contratarOnline,
  trialAgenda: academia.links.agendaExperimental,
};
