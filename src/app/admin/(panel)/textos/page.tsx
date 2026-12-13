import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { defaultContent } from "@/content/defaults";
import type { SiteTexts } from "@/lib/content/types";
import { PageTitle } from "../ui";
import { TextsForm } from "./texts-form";

export const metadata: Metadata = { title: "Textos e nota Google" };

export default async function TextsPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const texts: SiteTexts = { ...defaultContent.texts, ...((data?.texts as Partial<SiteTexts>) ?? {}) };
  const rating = {
    value: Number(data?.rating_value ?? defaultContent.rating.value),
    count: Number(data?.rating_count ?? defaultContent.rating.count),
    checkedAt: String(data?.rating_checked_at ?? defaultContent.rating.checkedAt),
  };
  return (
    <>
      <PageTitle
        title="Textos e nota Google"
        description="Textos principais, destaques, comodidades e a nota exibida. Itens desmarcados ficam ocultos no site até a confirmação."
      />
      <TextsForm initialTexts={texts} initialRating={rating} />
    </>
  );
}
