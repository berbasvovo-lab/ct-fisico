import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { defaultContent } from "@/content/defaults";
import { hhmm } from "@/lib/case";
import { PageTitle } from "../ui";
import { HoursForm } from "./hours-form";

export const metadata: Metadata = { title: "Horários" };

export default async function HoursPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from("opening_hours").select("*").order("weekday");
  const hours = defaultContent.hours.map((d) => {
    const r = (data ?? []).find((x: { weekday: number }) => x.weekday === d.weekday) as { opens: string; closes: string; opens2: string | null; closes2: string | null; closed: boolean } | undefined;
    return r
      ? { weekday: d.weekday, opens: hhmm(r.opens), closes: hhmm(r.closes), opens2: r.opens2 ? hhmm(r.opens2) : null, closes2: r.closes2 ? hhmm(r.closes2) : null, closed: r.closed }
      : { ...d, opens2: d.opens2 ?? null, closes2: d.closes2 ?? null };
  });
  return (
    <>
      <PageTitle
        title="Horários de funcionamento"
        description="Horário de Brasília. O site mostra “aberto/fechado agora” com base nesta tabela. Use o 2º período quando a academia fecha no meio do dia."
      />
      <HoursForm initial={hours} />
      <p className="mt-6 text-sm text-mute">
        Feriados e datas especiais:{" "}
        <Link href="/admin/horarios-especiais" className="text-white underline underline-offset-4">
          Feriados e horários especiais
        </Link>
        . Horários de turmas: edite cada modalidade em{" "}
        <Link href="/admin/modalidades" className="text-white underline underline-offset-4">
          Modalidades
        </Link>
        .
      </p>
    </>
  );
}
