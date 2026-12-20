import type { Metadata } from "next";
import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { formatPhone } from "@/lib/whatsapp";
import { PageTitle, Empty, Filters, adminBtn } from "../ui";
import { StatusSelect, ContactButtons } from "../records";
import { cn } from "@/lib/utils";
import { business } from "@/config/business";

export const metadata: Metadata = { title: "Visitas e aulas" };

const STATUSES = [
  { value: "pendente", label: "Pendente" },
  { value: "confirmada", label: "Confirmada" },
  { value: "realizada", label: "Realizada" },
  { value: "cancelada", label: "Cancelada" },
];

type Trial = { id: string; name: string; phone: string; modality: string; preferred_date: string; preferred_time: string; source: string; status: string; created_at: string };

export default async function TrialsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const { db } = await requireAdmin();
  let q = db.from("trial_requests").select("*").order("preferred_date", { ascending: true }).order("preferred_time", { ascending: true }).limit(500);
  if (status && STATUSES.some((s) => s.value === status)) q = q.eq("status", status);
  const { data, error } = await q;
  const rows = (data ?? []) as Trial[];

  return (
    <>
      <PageTitle
        title="Visitas e aulas"
        description="Pedidos feitos pelo formulário do site. Confirme cada horário com a pessoa pelo WhatsApp."
        actions={
          <a href={`/admin/exportar?tipo=solicitacoes${status ? `&status=${status}` : ""}`} className={cn(adminBtn.base, adminBtn.ghost)}>
            <Download className="size-4" aria-hidden /> Exportar CSV
          </a>
        }
      />
      <Filters base="/admin/solicitacoes" current={status} options={STATUSES} />
      {error ? <p className="mb-4 text-sm text-[#ff8a8e]">{error.message}</p> : null}
      {rows.length === 0 ? (
        <Empty>Nenhum pedido {status ? "com este status" : "ainda"}.</Empty>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="bg-coal text-xs uppercase tracking-wider text-mute">
              <tr>
                {["Data e hora", "Nome", "Telefone", "Interesse", "Origem", "Status", ""].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-4 py-3">
                    {new Date(`${r.preferred_date}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })} · {r.preferred_time.slice(0, 5)}
                  </td>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPhone(r.phone)}</td>
                  <td className="px-4 py-3">{r.modality}</td>
                  <td className="px-4 py-3 text-mute">{r.source || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusSelect kind="trial" id={r.id} value={r.status} options={STATUSES} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <ContactButtons
                      kind="trial"
                      id={r.id}
                      phone={r.phone}
                      message={`Olá, ${r.name.split(" ")[0]}! Aqui é da ${business.name}. Recebemos seu pedido de ${r.modality.toLowerCase()} para ${new Date(`${r.preferred_date}T12:00:00`).toLocaleDateString("pt-BR")} às ${r.preferred_time.slice(0, 5)}.`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
