import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Card, PageTitle } from "./ui";
import { ImportDefaultsButton } from "./import-defaults";

export const metadata: Metadata = { title: "Visão geral" };

const PERIODS = { "7": "7 dias", "30": "30 dias", "90": "90 dias" } as const;

function daysAgoIso(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

type Ev ={ event: string; label: string; source: string; session_id: string };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const { dias } = await searchParams;
  const days = dias && dias in PERIODS ? Number(dias) : 30;
  const since = daysAgoIso(days);
  const { db } = await requireAdmin();

  const [eventsRes, trialsRes, leadsRes, pendingRes, newLeadsRes, modsRes] = await Promise.all([
    db.from("analytics_events").select("event,label,source,session_id").gte("created_at", since).limit(50000),
    db.from("trial_requests").select("id", { count: "exact", head: true }).gte("created_at", since),
    db.from("leads").select("id", { count: "exact", head: true }).gte("created_at", since),
    db.from("trial_requests").select("id", { count: "exact", head: true }).eq("status", "pendente"),
    db.from("leads").select("id", { count: "exact", head: true }).eq("status", "novo"),
    db.from("modalities").select("id", { count: "exact", head: true }),
  ]);

  const events = (eventsRes.data ?? []) as Ev[];
  const visitors = new Set(events.filter((e) => e.event === "page_view" && e.session_id).map((e) => e.session_id)).size;
  const pageViews = events.filter((e) => e.event === "page_view").length;
  const waClicks = events.filter((e) => e.event === "whatsapp_click").length;
  const trials = trialsRes.count ?? 0;
  const leads = leadsRes.count ?? 0;
  const converting = new Set(events.filter((e) => ["whatsapp_click", "trial_request", "lead"].includes(e.event) && e.session_id).map((e) => e.session_id)).size;
  const conversion = visitors ? (converting / visitors) * 100 : 0;

  const tally = (list: string[]) =>
    Object.entries(list.reduce<Record<string, number>>((acc, k) => ((acc[k || "(direto)"] = (acc[k || "(direto)"] ?? 0) + 1), acc), {}))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

  const plans = tally(events.filter((e) => e.event === "plan_interest").map((e) => e.label));
  const sources = tally(
    Object.values(
      events.filter((e) => e.event === "page_view").reduce<Record<string, string>>((acc, e, i) => ((acc[e.session_id || `_${i}`] ??= e.source), acc), {}),
    ),
  );
  const waLabels = tally(events.filter((e) => e.event === "whatsapp_click").map((e) => e.label));

  const empty = (modsRes.count ?? 0) === 0;

  return (
    <>
      <PageTitle
        title="Visão geral"
        description="Números do site com base nos visitantes que aceitaram os cookies de estatística."
        actions={
          <nav aria-label="Período" className="flex">
            {Object.entries(PERIODS).map(([k, l]) => (
              <Link
                key={k}
                href={`/admin?dias=${k}`}
                aria-current={days === Number(k) ? "page" : undefined}
                className={`border border-white/15 px-4 py-2 text-sm ${days === Number(k) ? "bg-white text-ink" : "text-white/80 hover:text-white"}`}
              >
                {l}
              </Link>
            ))}
          </nav>
        }
      />

      {empty ? (
        <Card className="mb-8 border-l-4 border-l-brand">
          <p className="font-semibold">Banco de dados vazio</p>
          <p className="mt-1 text-sm text-mute">
            Importe o conteúdo inicial (modalidades, planos ocultos, horários, perguntas e galeria) para começar a editar. Nada é publicado sem a sua aprovação.
          </p>
          <div className="mt-4">
            <ImportDefaultsButton />
          </div>
        </Card>
      ) : null}

      {(pendingRes.count ?? 0) > 0 || (newLeadsRes.count ?? 0) > 0 ? (
        <div className="mb-8 flex flex-wrap gap-3">
          {(pendingRes.count ?? 0) > 0 ? (
            <Link href="/admin/solicitacoes?status=pendente" className="border border-brand bg-brand/10 px-4 py-3 text-sm">
              {pendingRes.count} visita(s)/aula(s) aguardando confirmação →
            </Link>
          ) : null}
          {(newLeadsRes.count ?? 0) > 0 ? (
            <Link href="/admin/interessados?status=novo" className="border border-white/20 px-4 py-3 text-sm">
              {newLeadsRes.count} interessado(s) novo(s) →
            </Link>
          ) : null}
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {[
          ["Visitantes", visitors],
          ["Páginas vistas", pageViews],
          ["Cliques no WhatsApp", waClicks],
          ["Pedidos de visita/aula", trials],
          ["Contatos deixados", leads],
          ["Taxa de conversão", `${conversion.toFixed(1).replace(".", ",")}%`],
        ].map(([l, v]) => (
          <Card key={l as string}>
            <dt className="text-xs uppercase tracking-wider text-mute">{l}</dt>
            <dd className="display mt-2 text-4xl">{v}</dd>
          </Card>
        ))}
      </dl>
      <p className="mt-3 text-xs text-mute">Conversão = visitantes que clicaram no WhatsApp, pediram visita ou deixaram contato ÷ visitantes.</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <Ranking title="Planos mais procurados" rows={plans} empty="Nenhum clique em plano no período." />
        <Ranking title="Origem do tráfego" rows={sources} empty="Sem visitas registradas no período." />
        <Ranking title="Botões de WhatsApp mais usados" rows={waLabels} empty="Sem cliques no período." />
      </div>
      {eventsRes.error ? <p className="mt-6 text-sm text-[#ff8a8e]">Erro ao ler estatísticas: {eventsRes.error.message}</p> : null}
    </>
  );
}

function Ranking({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) {
  const max = rows[0]?.[1] ?? 1;
  return (
    <Card>
      <h2 className="sub text-lg uppercase">{title}</h2>
      {rows.length ? (
        <ol className="mt-4 space-y-3">
          {rows.map(([k, v]) => (
            <li key={k}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{k}</span>
                <span className="tabular-nums text-mute">{v}</span>
              </div>
              <div className="mt-1 h-1.5 bg-white/10">
                <div className="h-full bg-brand" style={{ width: `${(v / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-mute">{empty}</p>
      )}
    </Card>
  );
}
