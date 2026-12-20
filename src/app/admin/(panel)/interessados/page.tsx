import type { Metadata } from "next";
import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { formatPhone } from "@/lib/whatsapp";
import { PageTitle, Empty, Filters, adminBtn } from "../ui";
import { StatusSelect, ContactButtons } from "../records";
import { cn } from "@/lib/utils";
import { business } from "@/config/business";

export const metadata: Metadata = { title: "Interessados" };

const STATUSES = [
  { value: "novo", label: "Novo" },
  { value: "em_contato", label: "Em contato" },
  { value: "matriculado", label: "Matriculado" },
  { value: "descartado", label: "Descartado" },
];

const KINDS: Record<string, string> = { contact: "Contato", interest: "Interesse", referral: "Indicação", campaign: "Campanha" };

type Lead = {
  id: string;
  kind: string;
  name: string;
  phone: string;
  email: string | null;
  interest: string;
  message: string;
  referred_by: string;
  campaign_slug: string;
  coupon_code: string;
  source: string;
  status: string;
  created_at: string;
};

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const { db } = await requireAdmin();
  let q = db.from("leads").select("*").order("created_at", { ascending: false }).limit(500);
  if (status && STATUSES.some((s) => s.value === status)) q = q.eq("status", status);
  const { data, error } = await q;
  const rows = (data ?? []) as Lead[];

  return (
    <>
      <PageTitle
        title="Interessados"
        description="Contatos deixados nos formulários de contato, campanhas e indicação."
        actions={
          <a href={`/admin/exportar?tipo=interessados${status ? `&status=${status}` : ""}`} className={cn(adminBtn.base, adminBtn.ghost)}>
            <Download className="size-4" aria-hidden /> Exportar CSV
          </a>
        }
      />
      <Filters base="/admin/interessados" current={status} options={STATUSES} />
      {error ? <p className="mb-4 text-sm text-[#ff8a8e]">{error.message}</p> : null}
      {rows.length === 0 ? (
        <Empty>Nenhum contato {status ? "com este status" : "ainda"}.</Empty>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[60rem] text-left text-sm">
            <thead className="bg-coal text-xs uppercase tracking-wider text-mute">
              <tr>
                {["Recebido", "Tipo", "Nome", "Telefone", "Detalhes", "Origem", "Status", ""].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3">
                    {new Date(r.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-4 py-3">{KINDS[r.kind] ?? r.kind}</td>
                  <td className="px-4 py-3">
                    {r.name}
                    {r.email ? <span className="block text-xs text-mute">{r.email}</span> : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPhone(r.phone)}</td>
                  <td className="max-w-xs px-4 py-3 text-white/85">
                    {[r.interest && `Interesse: ${r.interest}`, r.referred_by && `Indicado por: ${r.referred_by}`, r.campaign_slug && `Campanha: ${r.campaign_slug}`, r.coupon_code && `Cupom: ${r.coupon_code}`, r.message]
                      .filter(Boolean)
                      .map((t) => (
                        <span key={String(t)} className="block">
                          {t}
                        </span>
                      ))}
                  </td>
                  <td className="px-4 py-3 text-mute">{r.source || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusSelect kind="lead" id={r.id} value={r.status} options={STATUSES} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <ContactButtons kind="lead" id={r.id} phone={r.phone} message={`Olá, ${r.name.split(" ")[0]}! Aqui é da ${business.name}. Recebemos seu contato pelo site.`} />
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
