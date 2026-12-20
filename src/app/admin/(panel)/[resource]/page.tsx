import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { resourceBySlug } from "@/lib/admin/resources";
import { toFormValue } from "@/lib/admin/convert";
import { PageTitle } from "../ui";
import { ResourceManager, type Row } from "./resource-manager";

export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }): Promise<Metadata> {
  const { resource } = await params;
  return { title: resourceBySlug(resource)?.title ?? "Painel" };
}

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const def = resourceBySlug(resource);
  if (!def) notFound();
  const { db } = await requireAdmin();

  const { data, error } = await db.from(def.table).select("*").order(def.orderBy.column, { ascending: def.orderBy.ascending, nullsFirst: false }).limit(500);

  const rows: Row[] = (data ?? []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    values: Object.fromEntries(def.fields.map((f) => [f.name, toFormValue(f, r[f.name])])),
  }));

  return (
    <>
      <PageTitle title={def.title} description={def.description} />
      {error ? <p className="mb-6 border-l-4 border-brand bg-coal p-4 text-sm">Erro ao carregar: {error.message}</p> : null}
      <ResourceManager resource={def.slug} rows={rows} />
    </>
  );
}
