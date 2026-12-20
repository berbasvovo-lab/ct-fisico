import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content/get-content";
import { EmptyState, PageHero } from "@/components/site/page-hero";
import { Img } from "@/components/site/img";
import { business, cityState } from "@/config/business";
import { btn } from "@/components/site/ui-bits";
import { cn } from "@/lib/utils";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Blog",
  description: `Conteúdos sobre treino, saúde e novidades da ${business.name} em ${cityState}.`,
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const { posts } = await getContent();
  return (
    <>
      <PageHero title="Blog" intro="Treino, saúde e novidades da academia." crumbs={[{ label: "Blog" }]} />
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site">
          {posts.length ? (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <li key={p.id} className="group border border-white/10 bg-coal">
                  <Link href={`/blog/${p.slug}`} className="block h-full">
                    {p.coverUrl ? (
                      <div className="relative aspect-[16/10] overflow-hidden bg-steel">
                        <Img src={p.coverUrl} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                    ) : null}
                    <div className="p-6">
                      <time dateTime={p.publishedAt} className="text-sm text-mute">
                        {new Date(p.publishedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                      </time>
                      <h2 className="display mt-2 text-3xl text-white">{p.title}</h2>
                      {p.excerpt ? <p className="mt-3 line-clamp-3 text-mute">{p.excerpt}</p> : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Os primeiros conteúdos estão a caminho" text="Enquanto isso, acompanhe dicas e a rotina da academia no Instagram.">
              <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className={cn(btn.base, btn.ghost)}>
                Ver {business.instagramHandle}
              </a>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
