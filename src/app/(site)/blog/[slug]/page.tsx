import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { PageHero } from "@/components/site/page-hero";
import { Img } from "@/components/site/img";
import { RichText } from "@/components/site/rich-text";
import { TrackedLink } from "@/components/site/wa-link";
import { JsonLd } from "@/lib/seo";
import { business, siteUrl } from "@/config/business";
import { btn } from "@/components/site/ui-bits";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getContent()).posts.find((x) => x.slug === slug);
  if (!p) return { robots: { index: false } };
  return {
    title: p.title,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt, publishedTime: p.publishedAt, images: p.coverUrl ? [{ url: p.coverUrl }] : undefined },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getContent()).posts.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.excerpt,
          datePublished: p.publishedAt,
          image: p.coverUrl || undefined,
          url: `${siteUrl}/blog/${p.slug}`,
          publisher: { "@type": "Organization", name: business.fullName, url: siteUrl },
        }}
      />
      <PageHero title={p.title} intro={p.excerpt} crumbs={[{ href: "/blog", label: "Blog" }, { label: p.title }]} />
      <article className="bg-ink py-16 md:py-24">
        <div className="container-site max-w-3xl">
          <time dateTime={p.publishedAt} className="text-sm text-mute">
            Publicado em {new Date(p.publishedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
          </time>
          {p.coverUrl ? (
            <div className="relative mt-6 aspect-[16/9] overflow-hidden bg-coal">
              <Img src={p.coverUrl} alt="" fill priority sizes="768px" className="object-cover" />
            </div>
          ) : null}
          <div className="mt-10">
            <RichText text={p.body} />
          </div>
          <div className="mt-14 border-t border-white/10 pt-8">
            <TrackedLink href="/#agendar" label={`blog-${p.slug}`} className={cn(btn.base, btn.primary)}>
              Agendar uma visita
            </TrackedLink>
          </div>
        </div>
      </article>
    </>
  );
}
