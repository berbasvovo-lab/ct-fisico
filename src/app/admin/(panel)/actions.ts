"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { resourceBySlug } from "@/lib/admin/resources";
import { FieldError, fromFormValue } from "@/lib/admin/convert";
import { defaultContent } from "@/content/defaults";
import { toSnake } from "@/lib/case";
import type { SiteTexts } from "@/lib/content/types";

type Result = { ok: true; id?: string } | { ok: false; error: string; field?: string };

const refreshSite = () => revalidatePath("/", "layout");

export async function saveRow(resource: string, id: string | null, values: Record<string, unknown>): Promise<Result> {
  const { db } = await requireAdmin();
  const def = resourceBySlug(resource);
  if (!def) return { ok: false, error: "Recurso desconhecido." };

  const row: Record<string, unknown> = {};
  try {
    for (const f of def.fields) row[f.name] = fromFormValue(f, values[f.name]);
  } catch (e) {
    if (e instanceof FieldError) return { ok: false, error: e.message, field: e.field };
    throw e;
  }

  const query = id ? db.from(def.table).update(row).eq("id", id).select("id").single() : db.from(def.table).insert(row).select("id").single();
  const { data, error } = await query;
  if (error) {
    if (error.code === "23505") return { ok: false, error: "Já existe um registro com esse endereço/código." };
    return { ok: false, error: `Não foi possível salvar: ${error.message}` };
  }
  refreshSite();
  return { ok: true, id: (data as { id: string }).id };
}

export async function deleteRow(resource: string, id: string): Promise<Result> {
  const { db } = await requireAdmin();
  const def = resourceBySlug(resource);
  if (!def || !z.uuid().safeParse(id).success) return { ok: false, error: "Pedido inválido." };
  const { error } = await db.from(def.table).delete().eq("id", id);
  if (error) return { ok: false, error: `Não foi possível excluir: ${error.message}` };
  refreshSite();
  return { ok: true };
}

/** Envio de fotos/vídeos para o Storage (bucket "media"). */
export async function uploadMedia(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const { db } = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Escolha um arquivo." };
  if (file.size > 25 * 1024 * 1024) return { ok: false, error: "Arquivo acima de 25 MB." };
  if (!/^(image\/(jpeg|png|webp|avif|svg\+xml)|video\/(mp4|webm))$/.test(file.type)) return { ok: false, error: "Formato não aceito. Use JPG, PNG, WebP, AVIF, SVG, MP4 ou WebM." };

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) return { ok: false, error: `Falha no envio: ${error.message}` };
  const { data } = db.storage.from("media").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}

/* ------------------------------------------------------------------ */
/* Textos e configurações gerais                                       */
/* ------------------------------------------------------------------ */

const textsSchema = z.object({
  heroTitle: z.string().min(3).max(120),
  heroSubtitle: z.string().max(400),
  heroImageUrl: z.string().max(1000),
  heroImageAlt: z.string().max(200),
  aboutTitle: z.string().max(160),
  aboutParagraphs: z.array(z.string().max(2000)).max(10),
  aboutImageUrl: z.string().max(1000),
  aboutImageAlt: z.string().max(200),
  aboutHighlights: z.array(z.object({ title: z.string().max(80), text: z.string().max(400), published: z.boolean() })).max(20),
  amenities: z.array(z.object({ label: z.string().max(60), icon: z.string().max(40).optional(), published: z.boolean() })).max(30),
  locationReferences: z.array(z.string().max(200)).max(10),
  parkingInfo: z.string().max(400),
  trialClassOffered: z.boolean(),
  acceptsWellhub: z.boolean().nullable(),
  acceptsTotalPass: z.boolean().nullable(),
  logoUrl: z.string().max(1000),
});

export async function saveTexts(texts: SiteTexts, rating: { value: number; count: number; checkedAt: string }): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = textsSchema.safeParse(texts);
  if (!parsed.success) return { ok: false, error: `Verifique os campos: ${parsed.error.issues[0]?.path.join(".")} — ${parsed.error.issues[0]?.message}` };
  if (!(rating.value >= 1 && rating.value <= 5) || !(rating.count >= 0)) return { ok: false, error: "Nota ou quantidade de avaliações inválida." };

  const { error } = await db.from("site_settings").upsert({
    id: 1,
    texts: parsed.data,
    rating_value: rating.value,
    rating_count: Math.round(rating.count),
    rating_checked_at: rating.checkedAt || new Date().toISOString().slice(0, 10),
    updated_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: error.message };
  refreshSite();
  return { ok: true };
}

const hhmmSchema = z.string().regex(/^\d{2}:\d{2}$/);
const hoursSchema = z
  .array(
    z.object({
      weekday: z.number().int().min(0).max(6),
      opens: hhmmSchema,
      closes: hhmmSchema,
      opens2: hhmmSchema.nullable(),
      closes2: hhmmSchema.nullable(),
      closed: z.boolean(),
    }),
  )
  .length(7);

export async function saveHours(hours: z.input<typeof hoursSchema>): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = hoursSchema.safeParse(hours);
  if (!parsed.success) return { ok: false, error: "Horários inválidos. Use o formato HH:MM." };
  if (parsed.data.some((h) => !h.closed && h.opens >= h.closes)) return { ok: false, error: "O horário de fechamento deve ser depois da abertura." };
  if (parsed.data.some((h) => !h.closed && (h.opens2 === null) !== (h.closes2 === null))) return { ok: false, error: "Preencha a abertura e o fechamento do segundo período." };
  if (parsed.data.some((h) => !h.closed && h.opens2 && h.closes2 && (h.opens2 <= h.closes || h.opens2 >= h.closes2))) {
    return { ok: false, error: "O segundo período deve começar depois do primeiro e fechar depois de abrir." };
  }
  const { error } = await db.from("opening_hours").upsert(parsed.data);
  if (error) return { ok: false, error: error.message };
  refreshSite();
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Solicitações e interessados                                          */
/* ------------------------------------------------------------------ */

const trialStatus = z.enum(["pendente", "confirmada", "realizada", "cancelada"]);
const leadStatus = z.enum(["novo", "em_contato", "matriculado", "descartado"]);

export async function setTrialStatus(id: string, status: string): Promise<Result> {
  const { db } = await requireAdmin();
  const s = trialStatus.safeParse(status);
  if (!s.success || !z.uuid().safeParse(id).success) return { ok: false, error: "Pedido inválido." };
  const { error } = await db.from("trial_requests").update({ status: s.data }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/solicitacoes");
  return { ok: true };
}

export async function setLeadStatus(id: string, status: string): Promise<Result> {
  const { db } = await requireAdmin();
  const s = leadStatus.safeParse(status);
  if (!s.success || !z.uuid().safeParse(id).success) return { ok: false, error: "Pedido inválido." };
  const { error } = await db.from("leads").update({ status: s.data }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/interessados");
  return { ok: true };
}

/** Exclusão a pedido do titular (LGPD). */
export async function deletePersonalData(kind: "lead" | "trial", id: string): Promise<Result> {
  const { db } = await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Pedido inválido." };
  const { error } = await db.from(kind === "lead" ? "leads" : "trial_requests").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(kind === "lead" ? "/admin/interessados" : "/admin/solicitacoes");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Importar conteúdo padrão (primeira configuração)                    */
/* ------------------------------------------------------------------ */

export async function importDefaults(): Promise<Result> {
  const { db } = await requireAdmin();
  const c = defaultContent;
  const strip = <T extends { id?: string }>(x: T) => {
    const rest: Record<string, unknown> = { ...x };
    delete rest.id;
    return toSnake(rest);
  };

  const steps = [
    db.from("site_settings").upsert({ id: 1, texts: c.texts, rating_value: c.rating.value, rating_count: c.rating.count, rating_checked_at: c.rating.checkedAt }, { onConflict: "id", ignoreDuplicates: true }),
    db.from("opening_hours").upsert(c.hours, { onConflict: "weekday", ignoreDuplicates: true }),
    db.from("modalities").upsert(c.modalities.map(strip), { onConflict: "slug", ignoreDuplicates: true }),
    db.from("plans").upsert(c.plans.map(strip), { onConflict: "slug", ignoreDuplicates: true }),
  ];
  for (const s of steps) {
    const { error } = await s;
    if (error) return { ok: false, error: error.message };
  }

  // Tabelas sem chave natural: só importa se estiverem vazias.
  for (const [table, rows] of [
    ["faqs", c.faqs.map(strip)],
    ["gallery_items", c.gallery.map(strip)],
  ] as const) {
    const { count } = await db.from(table).select("id", { count: "exact", head: true });
    if (!count) {
      const { error } = await db.from(table).insert(rows as Record<string, unknown>[]);
      if (error) return { ok: false, error: error.message };
    }
  }
  refreshSite();
  return { ok: true };
}
