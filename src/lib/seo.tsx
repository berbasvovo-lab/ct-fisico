import { business, links, siteUrl } from "@/config/business";
import { academia } from "@/config/academia";
import { periodsOf } from "@/lib/hours";
import type { SiteContent } from "@/lib/content/types";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const absolute = (path: string) => new URL(path, siteUrl).toString();

/** Schema.org ExerciseGym (SEO local / Google Maps). */
export function gymJsonLd(content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "@id": `${siteUrl}/#gym`,
    name: business.fullName,
    alternateName: business.otherNames,
    description: academia.seo.descricao,
    url: siteUrl,
    telephone: business.phoneE164,
    image: absolute(content.texts.heroImageUrl),
    logo: absolute(content.texts.logoUrl || academia.logo.icone),
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      postalCode: business.address.postalCode,
      addressCountry: business.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    hasMap: links.maps,
    areaServed: { "@type": "City", name: business.address.city },
    sameAs: [business.instagramUrl, business.facebookUrl, links.listing, ...(academia.convenios.wellhub ? [links.wellhub] : [])].filter(Boolean),
    amenityFeature: content.texts.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a.label, value: true })),
    openingHoursSpecification: [
      ...content.hours.flatMap((h) =>
        periodsOf(h).map((p) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAY[h.weekday]}`, opens: p.opens, closes: p.closes })),
      ),
      ...content.specialHours.map((s) => ({
        "@type": "OpeningHoursSpecification",
        validFrom: s.date,
        validThrough: s.date,
        opens: s.closed ? "00:00" : s.opens,
        closes: s.closed ? "00:00" : s.closes,
      })),
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: content.rating.value,
      reviewCount: content.rating.count,
      bestRating: 5,
    },
    makesOffer: content.modalities.map((m) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: m.name, description: m.summary, url: `${siteUrl}/modalidades/${m.slug}` },
    })),
  };
}

export function faqJsonLd(content: SiteContent) {
  if (!content.faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
