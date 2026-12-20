import type { Metadata } from "next";
import { CalendarDays, MapPin } from "lucide-react";
import { getContent } from "@/lib/content/get-content";
import { EmptyState, PageHero } from "@/components/site/page-hero";
import { JsonLd } from "@/lib/seo";
import { business, fullAddress, cityState } from "@/config/business";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Eventos",
  description: `Calendário de eventos e atividades especiais da ${business.name} em ${cityState}.`,
  alternates: { canonical: "/eventos" },
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });

export default async function EventsPage() {
  const { events } = await getContent();
  return (
    <>
      <JsonLd
        data={
          events.length
            ? events.map((e) => ({
                "@context": "https://schema.org",
                "@type": "Event",
                name: e.title,
                description: e.description,
                startDate: e.startsAt,
                endDate: e.endsAt ?? undefined,
                eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
                location: { "@type": "Place", name: e.location || business.fullName, address: fullAddress },
                organizer: { "@type": "Organization", name: business.fullName },
              }))
            : null
        }
      />
      <PageHero title="Eventos" intro="Aulões, desafios e atividades especiais." crumbs={[{ label: "Eventos" }]} />
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site">
          {events.length ? (
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {events.map((e) => (
                <li key={e.id} className="grid gap-4 py-8 md:grid-cols-[16rem_1fr]">
                  <p className="flex items-start gap-2 text-white">
                    <CalendarDays className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                    <time dateTime={e.startsAt} className="first-letter:uppercase">{fmt(e.startsAt)}</time>
                  </p>
                  <div>
                    <h2 className="display text-3xl text-white">{e.title}</h2>
                    {e.description ? <p className="mt-2 max-w-2xl text-mute">{e.description}</p> : null}
                    <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
                      <MapPin className="size-4 text-brand" aria-hidden /> {e.location || business.address.street}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="Nenhum evento programado" text="Os próximos aulões e atividades especiais aparecem aqui assim que forem divulgados." />
          )}
        </div>
      </section>
    </>
  );
}
