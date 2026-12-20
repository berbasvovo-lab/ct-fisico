import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { LeadForm } from "@/components/site/lead-form";
import { ShareReferral } from "@/components/site/share-referral";
import { business, cityState } from "@/config/business";

export const metadata: Metadata = {
  title: "Indique um amigo",
  description: `Indique a ${business.name} para um amigo treinar com você em ${cityState}.`,
  alternates: { canonical: "/indique" },
};

export default function ReferralPage() {
  return (
    <>
      <PageHero
        title="Indique um amigo"
        intro={`Treinar acompanhado é mais fácil. Compartilhe a ${business.name} com quem você quer ver na academia.`}
        crumbs={[{ label: "Indique um amigo" }]}
      />
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-4xl text-white">Sou aluno e quero indicar</h2>
            <p className="mt-3 max-w-lg text-mute">
              Coloque seu nome e envie o link para o seu amigo. Quando ele entrar em contato pelo link, a recepção sabe que foi sua indicação.
            </p>
            <div className="mt-8">
              <ShareReferral />
            </div>
            <p className="mt-6 text-sm text-mute">Benefícios de indicação, quando houver, são informados pela recepção.</p>
          </div>
          <div className="border border-white/10 bg-coal p-6 md:p-9">
            <h2 className="display text-4xl text-white">Fui indicado</h2>
            <p className="mb-8 mt-2 text-mute">Deixe seu contato e diga quem indicou você.</p>
            <LeadForm kind="referral" submitLabel="Enviar" />
          </div>
        </div>
      </section>
    </>
  );
}
