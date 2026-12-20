import Link from "next/link";
import { academia } from "@/config/academia";
import { business, links } from "@/config/business";
import { InstagramIcon, SectionHeading, btn } from "./ui-bits";
import { LeadForm } from "./lead-form";
import { TrackedLink } from "./wa-link";
import { cn } from "@/lib/utils";

export function Contact({ interests }: { interests: string[] }) {
  return (
    <section id="contato" aria-labelledby="contato-title" className="bg-ink py-24 md:py-32">
      <div className="container-site grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeading
            id="contato-title"
            title="Contato"
            intro="Deixe seu contato e a equipe retorna, ou fale direto com a recepção."
          />
          <dl className="space-y-5 text-lg">
            <div>
              <dt className="sub text-sm font-semibold uppercase tracking-wider text-mute">Telefone e WhatsApp</dt>
              <dd>
                <a href={links.tel} className="text-white underline-offset-4 hover:underline">
                  {business.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="sub text-sm font-semibold uppercase tracking-wider text-mute">Instagram</dt>
              <dd>
                <TrackedLink href={business.instagramUrl} target="_blank" rel="noopener noreferrer" label="instagram-contato" className="text-white underline-offset-4 hover:underline">
                  {business.instagramHandle}
                </TrackedLink>
              </dd>
            </div>
          </dl>

          <div className="mt-12 border border-white/10 bg-coal p-7">
            <InstagramIcon className="size-8 text-white" />
            <p className="display mt-4 text-3xl text-white">{academia.textos.instagramTitulo}</p>
            <p className="mt-2 text-mute">{academia.textos.instagramTexto}</p>
            <TrackedLink href={business.instagramUrl} target="_blank" rel="noopener noreferrer" label="instagram-bloco" className={cn(btn.base, btn.ghost, "mt-6")}>
              Seguir {business.instagramHandle}
            </TrackedLink>
          </div>
          <p className="mt-6 text-sm text-mute">
            Treina na {business.name}? <Link href="/indique" className="text-white underline underline-offset-2">Indique um amigo</Link>.
          </p>
        </div>

        <div className="border border-white/10 bg-coal p-6 md:p-9">
          <h3 className="display text-4xl text-white">Quero ser chamado</h3>
          <p className="mb-8 mt-2 text-mute">Responderemos pelo telefone informado.</p>
          <LeadForm kind="interest" interests={interests} submitLabel="Enviar meus dados" />
        </div>
      </div>
    </section>
  );
}
