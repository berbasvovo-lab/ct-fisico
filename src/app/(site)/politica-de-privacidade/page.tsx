import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { ConsentSettingsButton } from "@/components/site/consent";
import { business, fullAddress } from "@/config/business";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: `Como a ${business.name} trata os dados pessoais coletados pelo site, conforme a LGPD.`,
  alternates: { canonical: "/politica-de-privacidade" },
};

const updated = "19 de dezembro de 2026";

/**
 * Modelo de política adequado à LGPD (Lei 13.709/2018).
 * Revise com a administração/assessoria jurídica antes de publicar:
 * nome empresarial, CNPJ e e-mail do encarregado estão em PENDENCIAS.md.
 */
export default function PrivacyPage() {
  const controller = process.env.NEXT_PUBLIC_LEGAL_NAME || business.fullName;
  const cnpj = process.env.NEXT_PUBLIC_LEGAL_CNPJ;
  const dpoEmail = process.env.NEXT_PUBLIC_PRIVACY_EMAIL;

  return (
    <>
      <PageHero title="Política de Privacidade" intro={`Atualizada em ${updated}.`} crumbs={[{ label: "Política de Privacidade" }]} />
      <article className="bg-ink py-16 md:py-24">
        <div className="container-site max-w-3xl space-y-10 text-lg leading-relaxed text-white/85 [&_h2]:display [&_h2]:text-3xl [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_ul]:marker:text-brand">
          <section className="space-y-4">
            <h2>1. Quem trata os seus dados</h2>
            <p>
              O controlador dos dados é {controller}
              {cnpj ? `, CNPJ ${cnpj}` : ""}, com endereço na {fullAddress}. Contato: {business.phoneDisplay}
              {dpoEmail ? ` ou ${dpoEmail}` : ""}.
            </p>
          </section>

          <section className="space-y-4">
            <h2>2. Quais dados coletamos e para quê</h2>
            <ul>
              <li><strong className="text-white">Agendamento de visita/aula experimental:</strong> nome, telefone, modalidade, data e horário desejados — para organizar e confirmar o atendimento.</li>
              <li><strong className="text-white">Formulários de contato, campanhas e indicação:</strong> nome, telefone, e-mail (opcional), interesse, mensagem e quem indicou — para retornar o contato.</li>
              <li><strong className="text-white">Estatísticas (somente com consentimento):</strong> páginas visitadas, cliques em botões e origem da visita (ex.: Google, Instagram, QR Code), sem identificar você. Não guardamos seu endereço IP.</li>
              <li><strong className="text-white">Marketing (somente com consentimento):</strong> Meta Pixel e Google Analytics para medir anúncios.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2>3. Bases legais</h2>
            <p>
              Tratamos os dados com base no seu consentimento (art. 7º, I, da LGPD), para procedimentos preliminares a um contrato a seu pedido (art. 7º, V) e no legítimo interesse
              de responder às suas solicitações (art. 7º, IX).
            </p>
          </section>

          <section className="space-y-4">
            <h2>4. WhatsApp</h2>
            <p>
              Alguns botões abrem o WhatsApp com uma mensagem pronta. O envio é feito por você, no aplicativo, e segue a política de privacidade do WhatsApp/Meta.
            </p>
          </section>

          <section className="space-y-4">
            <h2>5. Compartilhamento</h2>
            <p>
              Os dados ficam armazenados em provedor de banco de dados (Supabase) e hospedagem (Vercel) contratados pela academia. Se a academia usar ferramentas de atendimento ou
              agenda integradas, os dados da solicitação podem ser enviados a elas apenas para o atendimento. Não vendemos dados pessoais.
            </p>
          </section>

          <section className="space-y-4">
            <h2>6. Por quanto tempo guardamos</h2>
            <p>
              Solicitações e contatos são mantidos pelo tempo necessário para o atendimento e por até 12 meses depois, salvo obrigação legal. Você pode pedir a exclusão antes disso.
            </p>
          </section>

          <section className="space-y-4">
            <h2>7. Seus direitos</h2>
            <p>
              Você pode solicitar confirmação, acesso, correção, anonimização, portabilidade, exclusão dos dados e revogação do consentimento (art. 18 da LGPD), pelo telefone{" "}
              {business.phoneDisplay}
              {dpoEmail ? ` ou pelo e-mail ${dpoEmail}` : ""}. Também é possível reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
            </p>
          </section>

          <section className="space-y-4">
            <h2>8. Cookies</h2>
            <p>
              Usamos um cookie técnico para lembrar sua escolha de privacidade. Cookies de estatística e marketing só são ativados se você permitir, e você pode mudar a escolha a
              qualquer momento.
            </p>
            <ConsentSettingsButton className="text-white underline underline-offset-4" />
          </section>

          <section className="space-y-4">
            <h2>9. Segurança</h2>
            <p>
              O acesso aos dados é restrito à administração da academia, com autenticação e regras de acesso no banco de dados. As conexões do site são criptografadas (HTTPS).
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
