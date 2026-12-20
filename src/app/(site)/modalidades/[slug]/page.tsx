import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { defaultContent } from "@/content/defaults";
import { PageHero } from "@/components/site/page-hero";
import { ModalityFacts } from "@/components/site/modalities";
import { Img } from "@/components/site/img";
import { WaLink, TrackedLink } from "@/components/site/wa-link";
import { WhatsappIcon, btn } from "@/components/site/ui-bits";
import { waMessages } from "@/lib/whatsapp";
import { business, fullAddress, siteUrl } from "@/config/business";
import { academia } from "@/config/academia";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export function generateStaticParams() {
  return defaultContent.modalities.filter((m) => m.published).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = (await getContent()).modalities.find((x) => x.slug === slug);
  if (!m) return {};
  return {
    title: `${m.name} em ${business.address.city}`,
    description: `${m.summary} ${m.name} na ${business.name}, ${fullAddress}.`,
    alternates: { canonical: `/modalidades/${m.slug}` },
    openGraph: { title: `${m.name} na ${business.name} – ${business.address.city}`, description: m.summary, images: [{ url: m.imageUrl, alt: m.imageAlt }], url: `${siteUrl}/modalidades/${m.slug}` },
  };
}

export default async function ModalityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent();
  const m = content.modalities.find((x) => x.slug === slug);
  if (!m) notFound();
  const others = content.modalities.filter((x) => x.slug !== slug);

  return (
    <>
      <PageHero title={m.name} intro={m.summary} crumbs={[{ href: "/#modalidades", label: "Modalidades" }, { label: m.name }]} />
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden bg-coal">
              <Img src={m.imageUrl} alt={m.imageAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
            </div>
            {academia.imagensIlustrativas ? <p className="mt-3 text-xs text-mute">{academia.imagensAviso}</p> : null}
          </div>
          <div>
            <p className="text-lg leading-relaxed text-white/90">{m.description}</p>
            <div className="mt-8">
              <ModalityFacts m={m} />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WaLink message={waMessages.modality(m.name)} label={`pagina-modalidade-${m.slug}`} className={cn(btn.base, btn.primary)}>
                <WhatsappIcon className="size-5" /> Solicitar informações
              </WaLink>
              <TrackedLink href="/#agendar" label={`pagina-modalidade-agendar-${m.slug}`} className={cn(btn.base, btn.ghost)}>
                Agendar visita
              </TrackedLink>
            </div>
          </div>
        </div>
      </section>
      {others.length ? (
        <section className="border-t border-white/10 bg-coal py-16">
          <div className="container-site">
            <h2 className="display text-4xl text-white">Outras modalidades</h2>
            <ul className="mt-8 flex flex-wrap gap-3">
              {others.map((o) => (
                <li key={o.id}>
                  <Link href={`/modalidades/${o.slug}`} className="sub inline-flex min-h-12 items-center border border-white/15 px-5 text-lg uppercase text-white transition-colors hover:border-brand hover:bg-brand-strong hover:text-on-brand">
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
