import type { Announcement, SpecialHours } from "@/lib/content/types";
import { addDays, fmtTime, nowInSaoPaulo } from "@/lib/hours";

/**
 * Faixa de avisos acima do cabeçalho: comunicados ativos e o próximo horário
 * especial/feriado dos próximos 7 dias.
 */
export function AnnouncementBar({ announcements, specialHours }: { announcements: Announcement[]; specialHours: SpecialHours[] }) {
  const today = nowInSaoPaulo().isoDate;
  const in7 = addDays(today, 7);
  const nextSpecial = [...specialHours].sort((a, b) => a.date.localeCompare(b.date)).find((s) => s.date >= today && s.date <= in7);

  const items: { key: string; text: string; href?: string; label?: string }[] = [
    ...announcements.map((a) => ({ key: a.id, text: a.message, href: a.linkUrl || undefined, label: a.linkLabel || "Saiba mais" })),
    ...(nextSpecial
      ? [
          {
            key: `sp-${nextSpecial.id}`,
            text: `${new Date(`${nextSpecial.date}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}${nextSpecial.note ? ` (${nextSpecial.note})` : ""}: ${
              nextSpecial.closed ? "academia fechada" : `horário especial das ${fmtTime(nextSpecial.opens)} às ${fmtTime(nextSpecial.closes)}`
            }.`,
            href: "/#horarios",
            label: "Ver horários",
          },
        ]
      : []),
  ];
  if (!items.length) return null;

  return (
    <div className="relative z-[51] bg-brand-strong text-on-brand" role="region" aria-label="Avisos">
      <ul className="container-site flex flex-col gap-1 py-2 text-center text-sm md:flex-row md:justify-center md:gap-8">
        {items.map((i) => (
          <li key={i.key}>
            {i.text}{" "}
            {i.href ? (
              <a href={i.href} className="font-semibold underline underline-offset-2">
                {i.label}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
