import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content/get-content";
import { EmptyState, PageHero } from "@/components/site/page-hero";
import { Img } from "@/components/site/img";
import { WaLink } from "@/components/site/wa-link";
import { WhatsappIcon, btn } from "@/components/site/ui-bits";
import { waMessages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { business, cityState } from "@/config/business";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Campanhas e promoções",
  description: `Campanhas e condições especiais da ${business.name} em ${cityState}.`,
  alternates: { canonical: "/campanhas" },
};

export default async function CampaignsPage() {
  const { campaigns } = await getContent();
  return (
    <>
      <PageHero title="Campanhas" intro={`Condições especiais divulgadas pela ${business.name}.`} crumbs={[{ label: "Campanhas" }]} />
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site">
          {campaigns.length ? (
            <ul className="grid gap-6 md:grid-cols-2">
              {campaigns.map((c) => (
                <li key={c.id} className="group border border-white/10 bg-coal">
                  <Link href={`/campanhas/${c.slug}`} className="block">
                    {c.imageUrl ? (
                      <div className="relative aspect-[16/9] overflow-hidden bg-steel">
                        <Img src={c.imageUrl} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                    ) : null}
                    <div className="p-7">
                      <h2 className="display text-4xl text-white">{c.title}</h2>
                      {c.subtitle ? <p className="mt-2 text-mute">{c.subtitle}</p> : null}
                      {c.endsAt ? <p className="mt-4 text-sm text-white">Válida até {new Date(c.endsAt).toLocaleDateString("pt-BR")}</p> : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nenhuma campanha ativa no momento" text="Quando houver condições especiais, elas aparecem aqui e no Instagram da academia.">
              <WaLink message={waMessages.plans} label="campanhas-vazio" className={cn(btn.base, btn.primary)}>
                <WhatsappIcon className="size-5" /> Consultar planos pelo WhatsApp
              </WaLink>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
