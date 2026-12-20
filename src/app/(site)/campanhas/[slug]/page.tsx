import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/get-content";
import { Img } from "@/components/site/img";
import { LeadForm } from "@/components/site/lead-form";
import { WaLink } from "@/components/site/wa-link";
import { WhatsappIcon, btn } from "@/components/site/ui-bits";
import { waMessages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { business, cityState } from "@/config/business";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getContent()).campaigns.find((x) => x.slug === slug);
  if (!c) return { robots: { index: false } };
  return {
    title: c.title,
    description: c.subtitle || `Campanha da ${business.name} em ${cityState}.`,
    alternates: { canonical: `/campanhas/${c.slug}` },
    openGraph: { title: c.title, description: c.subtitle, images: c.imageUrl ? [{ url: c.imageUrl }] : undefined },
  };
}

/** Landing page de campanha — use estes links nos anúncios (com utm_source/utm_campaign). */
export default async function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent();
  const c = content.campaigns.find((x) => x.slug === slug);
  if (!c) notFound();

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-ink pb-20 pt-32 md:pt-40">
      {c.imageUrl ? (
        <div className="absolute inset-0 -z-10 opacity-35">
          <Img src={c.imageUrl} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        </div>
      ) : null}
      <div className="container-site grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h1 className="display text-[clamp(3rem,9vw,7.5rem)] text-white">{c.title}</h1>
          {c.subtitle ? <p className="mt-6 max-w-xl text-xl text-white/85">{c.subtitle}</p> : null}
          {c.body ? (
            <div className="mt-8 max-w-xl space-y-4 text-lg leading-relaxed text-mute">
              {c.body.split(/\n{2,}/).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          ) : null}
          {c.couponCode ? (
            <p className="mt-8 inline-flex items-center gap-3 border border-dashed border-brand px-5 py-3 text-white">
              Cupom: <strong className="display text-2xl tracking-wider">{c.couponCode}</strong>
            </p>
          ) : null}
          {c.endsAt ? <p className="mt-4 text-sm text-mute">Válida até {new Date(c.endsAt).toLocaleDateString("pt-BR")}.</p> : null}
          <div className="mt-8">
            <WaLink message={waMessages.campaign(c.title, c.couponCode)} label={`campanha-${c.slug}`} className={cn(btn.base, btn.primary)}>
              <WhatsappIcon className="size-5" /> {c.ctaLabel || "Quero aproveitar"}
            </WaLink>
          </div>
        </div>
        <div className="self-start border border-white/10 bg-coal p-6 md:p-9">
          <h2 className="display text-4xl text-white">Garanta seu contato</h2>
          <p className="mb-8 mt-2 text-mute">A recepção retorna com os detalhes da campanha.</p>
          <LeadForm kind="campaign" campaignSlug={c.slug} campaignTitle={c.title} defaultCoupon={c.couponCode} submitLabel={c.ctaLabel || "Quero aproveitar"} />
        </div>
      </div>
    </section>
  );
}
