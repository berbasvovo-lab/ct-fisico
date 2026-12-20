export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

export interface TimeSlot {
  weekday: Weekday;
  start: string; // "HH:MM"
  end: string; // "HH:MM"
}

export interface Modality {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  benefits: string[];
  audience: string;
  /** Horários específicos da modalidade. Vazio = durante o funcionamento. */
  schedule: TimeSlot[];
  scheduleNote: string;
  imageUrl: string;
  imageAlt: string;
  sort: number;
  published: boolean;
}

export interface Plan {
  id: string;
  slug: string;
  name: string;
  /** Valor em centavos. `null` = não divulgado → botão "Consultar valores". */
  priceCents: number | null;
  priceSuffix: string; // ex.: "/mês"
  durationLabel: string;
  benefits: string[];
  paymentMethods: string;
  conditions: string;
  highlight: boolean;
  sort: number;
  published: boolean;
}

export interface Teacher {
  id: string;
  name: string;
  photoUrl: string;
  education: string;
  specialties: string[];
  registry: string; // ex.: CREF
  schedule: string;
  bio: string;
  sort: number;
  published: boolean;
}

export type GalleryCategory =
  | "fachada"
  | "recepcao"
  | "musculacao"
  | "equipamentos"
  | "cardio"
  | "vestiarios"
  | "estacionamento"
  | "ambiente";

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  type: "image" | "video" | "tour360";
  url: string;
  posterUrl: string;
  alt: string;
  /** true = foto ilustrativa licenciada, não é da academia. */
  illustrative: boolean;
  sort: number;
  published: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  sort: number;
  published: boolean;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  reviewDate: string;
  sourceUrl: string;
  /** Só publique com autorização do autor ou via API oficial do Google. */
  published: boolean;
}

export interface OpeningHours {
  weekday: Weekday;
  opens: string;
  closes: string;
  /** Segundo período do dia (ex.: 16:00–21:00). null/ausente = só um período. */
  opens2?: string | null;
  closes2?: string | null;
  closed: boolean;
}

export interface SpecialHours {
  id: string;
  date: string; // YYYY-MM-DD
  opens: string;
  closes: string;
  closed: boolean;
  note: string;
  published: boolean;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  ctaLabel: string;
  couponCode: string;
  startsAt: string | null;
  endsAt: string | null;
  published: boolean;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string;
  publishedAt: string;
  published: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  location: string;
  published: boolean;
}

export interface Announcement {
  id: string;
  message: string;
  linkUrl: string;
  linkLabel: string;
  startsAt: string | null;
  endsAt: string | null;
  published: boolean;
}

export interface SiteTexts {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  aboutTitle: string;
  aboutParagraphs: string[];
  aboutImageUrl: string;
  aboutImageAlt: string;
  /** Itens da seção "Sobre" — só os confirmados aparecem. */
  aboutHighlights: { title: string; text: string; published: boolean }[];
  /** Estrutura/comodidades. */
  amenities: { label: string; icon?: string; published: boolean }[];
  locationReferences: string[];
  parkingInfo: string;
  trialClassOffered: boolean;
  acceptsWellhub: boolean | null;
  acceptsTotalPass: boolean | null;
  logoUrl: string;
}

export interface SiteContent {
  texts: SiteTexts;
  modalities: Modality[];
  plans: Plan[];
  teachers: Teacher[];
  gallery: GalleryItem[];
  faqs: Faq[];
  reviews: Review[];
  hours: OpeningHours[];
  specialHours: SpecialHours[];
  campaigns: Campaign[];
  posts: Post[];
  events: EventItem[];
  announcements: Announcement[];
  rating: { value: number; count: number; checkedAt: string; source: "manual" | "google-places" };
  source: "defaults" | "supabase";
}
