import { Check, ExternalLink, Minus } from "lucide-react";
import type { Plan } from "@/lib/content/types";
import { academia } from "@/config/academia";
import { links } from "@/config/business";
import { waMessages } from "@/lib/whatsapp";
import { SectionHeading, WhatsappIcon, btn } from "./ui-bits";
import { TrackedLink, WaLink } from "./wa-link";
import { cn } from "@/lib/utils";

const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function Plans({ plans }: { plans: Plan[] }) {
  return (
    <section id="planos" aria-labelledby="planos-title" className="relative overflow-hidden bg-ink py-24 md:py-32">
      <div className="container-site">
        {plans.length ? <PlanCards plans={plans} /> : <PlansConsult />}
      </div>
    </section>
  );
}

/** Sem valores confirmados: nada de preço inventado — só a consulta direta. */
function PlansConsult() {
  const periods = ["Mensal", "Trimestral", "Semestral", "Anual"];
  return (
    <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
      <div>
        <SectionHeading
          id="planos-title"
          title="Planos e matrículas"
          intro="Os valores e as condições são informados pela recepção, sempre atualizados. Escolha o período que você procura e receba as informações no WhatsApp."
          className="mb-0 md:mb-0"
        />
      </div>
      <div className="border border-white/10 bg-coal p-6 md:p-8">
        <p className="sub text-sm font-semibold uppercase tracking-wider text-white">Tenho interesse em um plano</p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {periods.map((p) => (
            <li key={p}>
              <WaLink
                message={`${waMessages.plans} Período: ${p}.`}
                label={`plano-${p.toLowerCase()}`}
                event="plan_interest"
                className="flex min-h-14 items-center justify-center border border-white/15 px-3 sub text-lg font-medium uppercase text-white transition-colors hover:border-brand hover:bg-brand-strong hover:text-on-brand"
              >
                {p}
              </WaLink>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-mute">A disponibilidade de cada período é confirmada no atendimento.</p>
        <WaLink message={waMessages.plans} label="planos-consultar" event="plan_interest" className={cn(btn.base, btn.primary, "mt-6 w-full")}>
          <WhatsappIcon className="size-5" /> Consultar valores pelo WhatsApp
        </WaLink>
      </div>
    </div>
  );
}

function PlanCards({ plans }: { plans: Plan[] }) {
  const allBenefits = [...new Set(plans.flatMap((p) => p.benefits))];
  return (
    <>
      <SectionHeading id="planos-title" title="Planos e matrículas" intro="Escolha o plano e fale com a recepção para concluir a matrícula." />
      <ul className={cn("grid gap-4", plans.length >= 4 ? "md:grid-cols-2 xl:grid-cols-4" : plans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {plans.map((p) => (
          <li key={p.id} className={cn("flex flex-col border bg-coal p-7", p.highlight ? "border-brand" : "border-white/10")}>
            {p.highlight ? <span className="sub mb-4 self-start bg-brand-strong px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-on-brand">Destaque</span> : null}
            <h3 className="display text-4xl text-white">{p.name}</h3>
            <p className="mt-1 text-mute">{p.durationLabel}</p>
            <p className="mt-6">
              {p.priceCents !== null ? (
                <>
                  <span className="display text-5xl text-white">{brl(p.priceCents)}</span>
                  <span className="text-mute">{p.priceSuffix}</span>
                </>
              ) : (
                <span className="sub text-lg uppercase text-white">Valor sob consulta</span>
              )}
            </p>
            {p.benefits.length ? (
              <ul className="mt-6 space-y-2 text-[15px] text-white/90">
                {p.benefits.map((b) => (
                  <li key={b} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
            ) : null}
            <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              {p.paymentMethods ? (
                <div>
                  <dt className="text-white">Formas de pagamento</dt>
                  <dd className="text-mute">{p.paymentMethods}</dd>
                </div>
              ) : null}
              {p.conditions ? (
                <div>
                  <dt className="text-white">Condições</dt>
                  <dd className="text-mute">{p.conditions}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-auto pt-7">
              <WaLink
                message={waMessages.plan(p.name)}
                label={`plano-${p.slug}`}
                event="plan_interest"
                className={cn(btn.base, p.highlight ? btn.primary : btn.ghost, "w-full")}
              >
                {p.priceCents !== null ? "Tenho interesse" : "Consultar valores pelo WhatsApp"}
              </WaLink>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-col gap-6 border-t border-white/10 pt-8 lg:flex-row lg:items-center lg:justify-between">
        <p className="max-w-xl text-sm text-mute">{academia.planosObservacao}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <WaLink message={waMessages.plans} label="planos-consultar" event="plan_interest" className={cn(btn.base, btn.primary)}>
            <WhatsappIcon className="size-5" /> Consultar pelo WhatsApp
          </WaLink>
          {links.buyOnline ? (
            <TrackedLink href={links.buyOnline} target="_blank" rel="noopener noreferrer" label="planos-contratar" event="plan_interest" className={cn(btn.base, btn.ghost)}>
              Contratar online <ExternalLink className="size-4" aria-hidden />
            </TrackedLink>
          ) : null}
        </div>
      </div>

      {plans.length >= 3 && allBenefits.length ? (
        <div className="mt-14 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sub mb-4 text-left text-lg font-semibold uppercase text-white">Compare os planos</caption>
            <thead>
              <tr className="border-b border-white/15">
                <th scope="col" className="py-3 pr-4 font-medium text-mute">
                  Item
                </th>
                {plans.map((p) => (
                  <th key={p.id} scope="col" className="sub px-4 py-3 text-base font-semibold uppercase text-white">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-3 pr-4 font-normal text-white">Valor</th>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3 text-white">
                    {p.priceCents !== null ? `${brl(p.priceCents)}${p.priceSuffix}` : "Sob consulta"}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-3 pr-4 font-normal text-white">Duração</th>
                {plans.map((p) => (
                  <td key={p.id} className="px-4 py-3 text-mute">{p.durationLabel || "—"}</td>
                ))}
              </tr>
              {allBenefits.map((b) => (
                <tr key={b} className="border-b border-white/10">
                  <th scope="row" className="py-3 pr-4 font-normal text-white">{b}</th>
                  {plans.map((p) => (
                    <td key={p.id} className="px-4 py-3">
                      {p.benefits.includes(b) ? (
                        <Check className="size-4 text-brand" aria-label="Incluído" />
                      ) : (
                        <Minus className="size-4 text-white/30" aria-label="Não incluído" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
