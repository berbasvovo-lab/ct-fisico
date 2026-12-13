import "server-only";
import type { Review, SiteContent } from "@/lib/content/types";

/**
 * Integração opcional com a Google Places API (New).
 * Defina GOOGLE_PLACES_API_KEY (somente servidor) e NEXT_PUBLIC_GOOGLE_PLACE_ID.
 * Os dados são atualizados no máximo uma vez por dia. As avaliações exibidas
 * por essa via levam a atribuição exigida pelo Google.
 */
interface PlacesResponse {
  rating?: number;
  userRatingCount?: number;
  reviews?: {
    name: string;
    rating: number;
    text?: { text: string };
    originalText?: { text: string };
    publishTime?: string;
    authorAttribution?: { displayName?: string; uri?: string };
    googleMapsUri?: string;
  }[];
}

export async function getGooglePlaceSummary(): Promise<Pick<SiteContent, "rating" | "reviews"> | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID;
  if (!key || !placeId) return null;

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=pt-BR`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews",
      },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      console.error("[google-places] HTTP", res.status);
      return null;
    }
    const data = (await res.json()) as PlacesResponse;
    if (typeof data.rating !== "number" || typeof data.userRatingCount !== "number") return null;

    const reviews: Review[] = (data.reviews ?? [])
      .filter((r) => (r.originalText?.text ?? r.text?.text ?? "").trim().length > 0)
      .map((r) => ({
        id: r.name,
        author: r.authorAttribution?.displayName ?? "Usuário do Google",
        rating: r.rating,
        text: r.originalText?.text ?? r.text?.text ?? "",
        reviewDate: r.publishTime ?? "",
        sourceUrl: r.googleMapsUri ?? r.authorAttribution?.uri ?? "",
        published: true,
      }));

    return {
      rating: {
        value: data.rating,
        count: data.userRatingCount,
        checkedAt: new Date().toISOString().slice(0, 10),
        source: "google-places",
      },
      reviews,
    };
  } catch (err) {
    console.error("[google-places]", err);
    return null;
  }
}
