import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/get-content";
import { siteUrl } from "@/config/business";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  const now = new Date();
  const entry = (path: string, priority: number, lastModified: Date = now): MetadataRoute.Sitemap[number] => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency: "weekly",
    priority,
  });

  return [
    entry("", 1),
    ...c.modalities.map((m) => entry(`/modalidades/${m.slug}`, 0.8)),
    entry("/indique", 0.4),
    entry("/politica-de-privacidade", 0.2),
    // Páginas de listagem só entram quando têm conteúdo publicado.
    ...(c.campaigns.length ? [entry("/campanhas", 0.6), ...c.campaigns.map((x) => entry(`/campanhas/${x.slug}`, 0.6))] : []),
    ...(c.posts.length ? [entry("/blog", 0.6), ...c.posts.map((p) => entry(`/blog/${p.slug}`, 0.5, new Date(p.publishedAt)))] : []),
    ...(c.events.length ? [entry("/eventos", 0.5)] : []),
  ];
}
