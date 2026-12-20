import Link from "next/link";
import { academia } from "@/config/academia";
import { business, links } from "@/config/business";
import type { SiteContent } from "@/lib/content/types";
import { summarizeHours } from "@/lib/hours";
import { Logo } from "./logo";
import { ConsentSettingsButton } from "./consent";
import { InstagramIcon } from "./ui-bits";
import type { NavItem } from "./header";

export function Footer({ content, nav }: { content: SiteContent; nav: NavItem[] }) {
  const year = new Date().getFullYear();
  const extra: NavItem[] = [
    content.campaigns.length ? { href: "/campanhas", label: "Campanhas" } : null,
    content.posts.length ? { href: "/blog", label: "Blog" } : null,
    content.events.length ? { href: "/eventos", label: "Eventos" } : null,
    { href: "/indique", label: "Indique um amigo" },
  ].filter(Boolean) as NavItem[];

  return (
    <footer className="border-t border-white/10 bg-ink pb-28 pt-16 md:pb-12">
      <div className="container-site grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo logoUrl={content.texts.logoUrl} />
          <p className="mt-6 max-w-xs text-mute">{academia.textos.rodape}</p>
          <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-white hover:text-brand">
            <InstagramIcon className="size-5" /> {business.instagramHandle}
          </a>
        </div>
        <div>
          <h2 className="sub text-sm font-semibold uppercase tracking-wider text-white">Endereço</h2>
          <address className="mt-4 not-italic leading-relaxed text-mute">
            {business.address.street}
            <br />
            {business.address.neighborhood}, {business.address.city} – {business.address.state}
            <br />
            CEP {business.address.postalCode}
          </address>
          <p className="mt-3">
            <a href={links.tel} className="text-white hover:underline">
              {business.phoneDisplay}
            </a>
          </p>
        </div>
        <div>
          <h2 className="sub text-sm font-semibold uppercase tracking-wider text-white">Horários</h2>
          <ul className="mt-4 space-y-1 text-mute">
            {summarizeHours(content.hours).map((g) => (
              <li key={g.label}>
                {g.label}: {g.time}
              </li>
            ))}
            {content.hours.some((h) => h.closed) ? <li>Demais dias: fechado</li> : null}
          </ul>
        </div>
        <nav aria-label="Rodapé">
          <h2 className="sub text-sm font-semibold uppercase tracking-wider text-white">Navegação</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-mute lg:grid-cols-1">
            {[...nav, ...extra].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-site mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-mute md:flex-row md:items-center md:justify-between md:pr-28">
        <p>
          © {year} {business.fullName}.{academia.demonstracao ? " Site de demonstração: não é o site oficial da academia." : ""}{academia.imagensIlustrativas ? " As fotos são ilustrativas (Unsplash)." : ""}
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/politica-de-privacidade" className="hover:text-white">
            Política de Privacidade
          </Link>
          <ConsentSettingsButton className="hover:text-white" />
        </div>
      </div>
    </footer>
  );
}
