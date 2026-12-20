import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { business } from "@/config/business";

export const dynamic = "force-dynamic";

const CONFIG = {
  solicitacoes: {
    table: "trial_requests",
    order: "created_at",
    cols: ["created_at", "name", "phone", "modality", "preferred_date", "preferred_time", "status", "source", "medium", "utm_campaign"],
    header: ["Recebido em", "Nome", "Telefone", "Interesse", "Data desejada", "Horário", "Status", "Origem", "Mídia", "Campanha"],
  },
  interessados: {
    table: "leads",
    order: "created_at",
    cols: ["created_at", "kind", "name", "phone", "email", "interest", "message", "referred_by", "campaign_slug", "coupon_code", "status", "source", "medium", "utm_campaign"],
    header: ["Recebido em", "Tipo", "Nome", "Telefone", "E-mail", "Interesse", "Mensagem", "Indicado por", "Campanha", "Cupom", "Status", "Origem", "Mídia", "Campanha UTM"],
  },
} as const;

/** Escapa e neutraliza fórmulas (CSV injection) para abrir com segurança no Excel. */
function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const { db } = await requireAdmin();
  const tipo = req.nextUrl.searchParams.get("tipo") as keyof typeof CONFIG | null;
  const status = req.nextUrl.searchParams.get("status");
  if (!tipo || !(tipo in CONFIG)) return NextResponse.json({ error: "tipo inválido" }, { status: 400 });
  const cfg = CONFIG[tipo];

  let q = db.from(cfg.table).select(cfg.cols.join(",")).order(cfg.order, { ascending: false }).limit(10000);
  if (status && /^[a-z_]{3,20}$/.test(status)) q = q.eq("status", status);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const lines = [cfg.header.map(cell).join(";"), ...((data ?? []) as unknown as Record<string, unknown>[]).map((r) => cfg.cols.map((c) => cell(r[c])).join(";"))];
  const csv = "﻿" + lines.join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${business.fileId}-${tipo}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
