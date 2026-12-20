import "server-only";
import { cache } from "react";
import { defaultContent } from "@/content/defaults";
import { publicClient } from "@/lib/supabase/clients";
import { toCamel, hhmm } from "@/lib/case";
import { getGooglePlaceSummary } from "@/lib/google-places";
import type {
  Announcement, Campaign, EventItem, Faq, GalleryItem, Modality, OpeningHours,
  Plan, Post, Review, SiteContent, SiteTexts, SpecialHours, Teacher,
} from "./types";

const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort;
const publishedOnly = <T extends { published: boolean }>(items: T[]) => items.filter((i) => i.published);

function withinWindow(item: { startsAt: string | null; endsAt: string | null }, now = new Date()) {
  if (item.startsAt && new Date(item.startsAt) > now) return false;
  if (item.endsAt && new Date(item.endsAt) < now) return false;
  return true;
}

/** Pergunta gerada a partir das opções Wellhub/TotalPass do painel (só quando confirmadas). */
function partnerFaq(t: SiteTexts): Faq[] {
  const w = t.acceptsWellhub;
  const tp = t.acceptsTotalPass;
  if (w === null && tp === null) return [];
  const names = [w !== null ? "Wellhub (Gympass)" : "", tp !== null ? "TotalPass" : ""].filter(Boolean);
  const parts: string[] = [];
  if (w !== null) parts.push(w ? "aceitamos Wellhub (Gympass)" : "não aceitamos Wellhub (Gympass)");
  if (tp !== null) parts.push(tp ? "aceitamos TotalPass" : "não aceitamos TotalPass");
  const answer = `No momento, ${parts.join(" e ")}. Para confirmar o plano do seu benefício, fale com a recepção pelo WhatsApp.`;
  return [{ id: "partners", question: `A academia aceita ${names.join(" ou ")}?`, answer, sort: 999, published: true }];
}

/** Remove do conteúdo público tudo o que não está publicado. */
function publicView(c: SiteContent): SiteContent {
  return {
    ...c,
    texts: {
      ...c.texts,
      aboutHighlights: c.texts.aboutHighlights.filter((h) => h.published),
      amenities: c.texts.amenities.filter((a) => a.published),
    },
    modalities: publishedOnly(c.modalities).sort(bySort),
    plans: publishedOnly(c.plans).sort(bySort),
    teachers: publishedOnly(c.teachers).sort(bySort),
    gallery: publishedOnly(c.gallery).sort(bySort),
    faqs: [...publishedOnly(c.faqs).filter((f) => f.answer.trim()).sort(bySort), ...partnerFaq(c.texts)],
    reviews: publishedOnly(c.reviews),
    specialHours: publishedOnly(c.specialHours),
    campaigns: publishedOnly(c.campaigns).filter((x) => withinWindow(x)),
    posts: publishedOnly(c.posts).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    events: publishedOnly(c.events).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    announcements: publishedOnly(c.announcements).filter((x) => withinWindow(x)),
  };
}

async function loadFromSupabase(): Promise<SiteContent | null> {
  const db = publicClient();
  if (!db) return null;
  try {
    const [settings, modalities, plans, teachers, gallery, faqs, reviews, hours, special, campaigns, posts, events, announcements] =
      await Promise.all([
        db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        db.from("modalities").select("*"),
        db.from("plans").select("*"),
        db.from("teachers").select("*"),
        db.from("gallery_items").select("*"),
        db.from("faqs").select("*"),
        db.from("reviews").select("*"),
        db.from("opening_hours").select("*"),
        db.from("special_hours").select("*").gte("date", new Date(Date.now() - 86400000).toISOString().slice(0, 10)),
        db.from("campaigns").select("*"),
        db.from("posts").select("*"),
        db.from("events").select("*").gte("starts_at", new Date(Date.now() - 86400000).toISOString()),
        db.from("announcements").select("*"),
      ]);

    const firstError = [settings, modalities, plans, teachers, gallery, faqs, reviews, hours, special, campaigns, posts, events, announcements]
      .find((r) => r.error)?.error;
    if (firstError) {
      console.error("[content] Supabase indisponível, usando conteúdo padrão:", firstError.message);
      return null;
    }

    const rows = <T>(r: { data: unknown }) => ((r.data as Record<string, unknown>[] | null) ?? []).map((x) => toCamel<T>(x));
    const s = settings.data as Record<string, unknown> | null;
    const texts: SiteTexts = { ...defaultContent.texts, ...((s?.texts as Partial<SiteTexts>) ?? {}) };
    const hoursRows = rows<OpeningHours>(hours).map((h) => ({
      ...h,
      opens: hhmm(h.opens),
      closes: hhmm(h.closes),
      opens2: h.opens2 ? hhmm(h.opens2) : null,
      closes2: h.closes2 ? hhmm(h.closes2) : null,
    }));

    return {
      source: "supabase",
      texts,
      rating: {
        value: Number(s?.rating_value ?? defaultContent.rating.value),
        count: Number(s?.rating_count ?? defaultContent.rating.count),
        checkedAt: String(s?.rating_checked_at ?? defaultContent.rating.checkedAt),
        source: "manual",
      },
      modalities: rows<Modality>(modalities),
      plans: rows<Plan>(plans),
      teachers: rows<Teacher>(teachers),
      gallery: rows<GalleryItem>(gallery),
      faqs: rows<Faq>(faqs),
      reviews: rows<Review>(reviews),
      hours: hoursRows.length === 7 ? hoursRows : defaultContent.hours,
      specialHours: rows<SpecialHours>(special).map((h) => ({ ...h, opens: hhmm(h.opens), closes: hhmm(h.closes) })),
      campaigns: rows<Campaign>(campaigns),
      posts: rows<Post>(posts),
      events: rows<EventItem>(events),
      announcements: rows<Announcement>(announcements),
    };
  } catch (err) {
    console.error("[content] Falha ao ler o Supabase, usando conteúdo padrão:", err);
    return null;
  }
}

/**
 * Conteúdo público do site. Com Supabase configurado, o banco é a fonte;
 * sem ele, usa `src/content/defaults.ts`. Itens não publicados nunca saem daqui.
 */
export const getContent = cache(async (): Promise<SiteContent> => {
  const base = (await loadFromSupabase()) ?? defaultContent;
  const google = await getGooglePlaceSummary();
  const content = google
    ? { ...base, rating: google.rating, reviews: [...base.reviews, ...google.reviews] }
    : base;
  return publicView(content);
});
