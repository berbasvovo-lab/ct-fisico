/**
 * Dados verificados da CT Físico.
 *
 * Fontes consultadas em 12/12/2026:
 * - Ficha do Google Maps "CT Físico" (endereço, CEP, telefone, horários, nota e
 *   quantidade de avaliações, coordenadas, Plus Code).
 * - Perfil oficial no Instagram @ct.fisico (modalidades listadas na bio).
 * - Logotipo público (cores preto, vermelho e branco).
 *
 * Tudo o que NÃO está aqui (preços, professores, depoimentos, estrutura
 * detalhada) fica em `src/content/defaults.ts` com `published: false` até a
 * academia confirmar. Veja PENDENCIAS.md.
 */
export const business = {
  name: "CT Físico",
  fullName: "CT Físico – Centro de Treinamento",
  segment: "Academia e condicionamento físico",
  phoneDisplay: "(14) 99602-2442",
  phoneE164: "+5514996022442",
  whatsappNumber: "5514996022442",
  instagramUrl: "https://www.instagram.com/ct.fisico/",
  instagramHandle: "@ct.fisico",
  address: {
    street: "Avenida Maria Fernandes Cavalari, 2022",
    neighborhood: "Jardim Morumbi",
    city: "Marília",
    state: "SP",
    postalCode: "17526-431",
    country: "BR",
  },
  geo: { lat: -22.2345383, lng: -49.9751165 },
  plusCode: "Q28F+5X Marília - SP",
  timezone: "America/Sao_Paulo",
  google: {
    rating: 4.7,
    reviewCount: 241,
    checkedAt: "2026-12-12",
    cid: "8394299311697129815",
    /** Preencha com o Place ID (ChIJ...) para o link direto "Avaliar". */
    placeId: process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID ?? "",
  },
} as const;

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ctfisico.com.br").replace(/\/$/, "");

export const fullAddress = `${business.address.street} – ${business.address.neighborhood}, ${business.address.city} – ${business.address.state}, ${business.address.postalCode}`;

export const links = {
  maps: `https://www.google.com/maps?cid=${business.google.cid}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${business.geo.lat},${business.geo.lng}`,
  waze: `https://waze.com/ul?ll=${business.geo.lat},${business.geo.lng}&navigate=yes`,
  mapEmbed: `https://www.google.com/maps?q=${business.geo.lat},${business.geo.lng}&z=17&output=embed`,
  reviews: `https://www.google.com/maps?cid=${business.google.cid}`,
  writeReview: business.google.placeId
    ? `https://search.google.com/local/writereview?placeid=${business.google.placeId}`
    : `https://www.google.com/maps?cid=${business.google.cid}`,
  tel: `tel:${business.phoneE164}`,
};
