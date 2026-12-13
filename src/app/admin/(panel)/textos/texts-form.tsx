"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SiteTexts } from "@/lib/content/types";
import { saveTexts } from "../actions";
import { Field, fieldClass } from "@/components/site/form-fields";
import { adminBtn, Card } from "../ui";
import { cn } from "@/lib/utils";

type Rating = { value: number; count: number; checkedAt: string };

export function TextsForm({ initialTexts, initialRating }: { initialTexts: SiteTexts; initialRating: Rating }) {
  const [t, setT] = useState(initialTexts);
  const [rating, setRating] = useState(initialRating);
  const [pending, start] = useTransition();
  const set = <K extends keyof SiteTexts>(k: K, v: SiteTexts[K]) => setT((s) => ({ ...s, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await saveTexts(t, rating);
      if (r.ok) toast.success("Textos salvos. O site é atualizado em instantes.");
      else toast.error(r.error);
    });
  };

  const tri = (v: boolean | null) => (v === null ? "" : v ? "sim" : "nao");
  const fromTri = (s: string) => (s === "" ? null : s === "sim");

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-8">
      <Card className="space-y-5">
        <h2 className="sub text-xl uppercase">Abertura (hero)</h2>
        <Field id="heroTitle" label="Título">
          <input id="heroTitle" className={fieldClass} value={t.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
        </Field>
        <Field id="heroSubtitle" label="Subtítulo">
          <textarea id="heroSubtitle" rows={3} className={cn(fieldClass, "py-3")} value={t.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} />
        </Field>
        <Field id="heroImageUrl" label="Imagem de fundo (link)" hint="Envie a foto em Galeria e cole o link aqui, ou use um link https://.">
          <input id="heroImageUrl" className={fieldClass} value={t.heroImageUrl} onChange={(e) => set("heroImageUrl", e.target.value)} />
        </Field>
        <Field id="heroImageAlt" label="Descrição da imagem">
          <input id="heroImageAlt" className={fieldClass} value={t.heroImageAlt} onChange={(e) => set("heroImageAlt", e.target.value)} />
        </Field>
        <Field id="logoUrl" label="Logo oficial (link)" hint="Vazio = selo redesenhado a partir do Instagram. Envie o arquivo original (quadrado, de preferência SVG ou PNG transparente).">
          <input id="logoUrl" className={fieldClass} value={t.logoUrl} onChange={(e) => set("logoUrl", e.target.value)} />
        </Field>
      </Card>

      <Card className="space-y-5">
        <h2 className="sub text-xl uppercase">Nossa academia</h2>
        <Field id="aboutTitle" label="Título">
          <input id="aboutTitle" className={fieldClass} value={t.aboutTitle} onChange={(e) => set("aboutTitle", e.target.value)} />
        </Field>
        <Field id="aboutParagraphs" label="Texto" hint="Linha em branco separa parágrafos.">
          <textarea
            id="aboutParagraphs"
            rows={6}
            className={cn(fieldClass, "py-3")}
            value={t.aboutParagraphs.join("\n\n")}
            onChange={(e) => set("aboutParagraphs", e.target.value.split(/\n{2,}/))}
            onBlur={(e) => set("aboutParagraphs", e.target.value.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean))}
          />
        </Field>
        <Field id="aboutImageUrl" label="Foto (link)">
          <input id="aboutImageUrl" className={fieldClass} value={t.aboutImageUrl} onChange={(e) => set("aboutImageUrl", e.target.value)} />
        </Field>
        <Field id="aboutImageAlt" label="Descrição da foto">
          <input id="aboutImageAlt" className={fieldClass} value={t.aboutImageAlt} onChange={(e) => set("aboutImageAlt", e.target.value)} />
        </Field>

        <fieldset className="space-y-3">
          <legend className="sub mb-2 text-sm font-medium uppercase tracking-wider">Destaques (história, missão, diferenciais…)</legend>
          {t.aboutHighlights.map((h, i) => (
            <div key={i} className="grid gap-2 border border-white/10 p-3 md:grid-cols-[1fr_2fr_auto_auto] md:items-center">
              <input aria-label="Título do destaque" className={fieldClass} value={h.title} onChange={(e) => set("aboutHighlights", t.aboutHighlights.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
              <input aria-label="Texto do destaque" className={fieldClass} value={h.text} onChange={(e) => set("aboutHighlights", t.aboutHighlights.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-5 accent-[#e50914]" checked={h.published} onChange={(e) => set("aboutHighlights", t.aboutHighlights.map((x, j) => (j === i ? { ...x, published: e.target.checked } : x)))} />
                Publicado
              </label>
              <button type="button" aria-label="Remover destaque" onClick={() => set("aboutHighlights", t.aboutHighlights.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center text-[#ff8a8e]">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => set("aboutHighlights", [...t.aboutHighlights, { title: "", text: "", published: false }])} className={cn(adminBtn.base, adminBtn.ghost)}>
            <Plus className="size-4" aria-hidden /> Adicionar destaque
          </button>
        </fieldset>
      </Card>

      <Card className="space-y-4">
        <h2 className="sub text-xl uppercase">Estrutura e comodidades</h2>
        <p className="text-sm text-mute">Marque apenas o que a academia realmente oferece.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {t.amenities.map((a, i) => (
            <div key={i} className="flex items-center gap-2 border border-white/10 p-2">
              <input type="checkbox" aria-label={`Publicar ${a.label}`} className="size-5 accent-[#e50914]" checked={a.published} onChange={(e) => set("amenities", t.amenities.map((x, j) => (j === i ? { ...x, published: e.target.checked } : x)))} />
              <input aria-label="Nome da comodidade" className={cn(fieldClass, "min-h-10")} value={a.label} onChange={(e) => set("amenities", t.amenities.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <button type="button" aria-label="Remover" onClick={() => set("amenities", t.amenities.filter((_, j) => j !== i))} className="inline-flex size-10 shrink-0 items-center justify-center text-[#ff8a8e]">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => set("amenities", [...t.amenities, { label: "", published: false }])} className={cn(adminBtn.base, adminBtn.ghost)}>
          <Plus className="size-4" aria-hidden /> Adicionar comodidade
        </button>
        <div className="grid gap-4 pt-2 sm:grid-cols-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-5 accent-[#e50914]" checked={t.trialClassOffered} onChange={(e) => set("trialClassOffered", e.target.checked)} />
            Oferece aula experimental
          </label>
          <Field id="wellhub" label="Aceita Wellhub (Gympass)">
            <select id="wellhub" className={fieldClass} value={tri(t.acceptsWellhub)} onChange={(e) => set("acceptsWellhub", fromTri(e.target.value))}>
              <option value="">Não informar</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
          </Field>
          <Field id="totalpass" label="Aceita TotalPass">
            <select id="totalpass" className={fieldClass} value={tri(t.acceptsTotalPass)} onChange={(e) => set("acceptsTotalPass", fromTri(e.target.value))}>
              <option value="">Não informar</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
          </Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <h2 className="sub text-xl uppercase">Localização</h2>
        <Field id="locationReferences" label="Pontos de referência" hint="Um por linha.">
          <textarea
            id="locationReferences"
            rows={3}
            className={cn(fieldClass, "py-3")}
            value={t.locationReferences.join("\n")}
            onChange={(e) => set("locationReferences", e.target.value.split("\n"))}
            onBlur={(e) => set("locationReferences", e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))}
          />
        </Field>
        <Field id="parkingInfo" label="Estacionamento" hint="Vazio = não exibido.">
          <input id="parkingInfo" className={fieldClass} value={t.parkingInfo} onChange={(e) => set("parkingInfo", e.target.value)} />
        </Field>
      </Card>

      <Card className="space-y-5">
        <h2 className="sub text-xl uppercase">Nota no Google</h2>
        <p className="text-sm text-mute">Atualize conferindo o perfil da academia no Google Maps. Com a integração do Google Places ativa, a nota é atualizada automaticamente.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="ratingValue" label="Nota">
            <input id="ratingValue" inputMode="decimal" className={fieldClass} value={String(rating.value).replace(".", ",")} onChange={(e) => setRating((r) => ({ ...r, value: Number(e.target.value.replace(",", ".")) || 0 }))} />
          </Field>
          <Field id="ratingCount" label="Nº de avaliações">
            <input id="ratingCount" inputMode="numeric" className={fieldClass} value={rating.count} onChange={(e) => setRating((r) => ({ ...r, count: Number(e.target.value.replace(/\D/g, "")) || 0 }))} />
          </Field>
          <Field id="ratingChecked" label="Conferido em">
            <input id="ratingChecked" type="date" className={fieldClass} value={rating.checkedAt} onChange={(e) => setRating((r) => ({ ...r, checkedAt: e.target.value }))} />
          </Field>
        </div>
      </Card>

      <div className="sticky bottom-0 -mx-5 border-t border-white/10 bg-ink/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <button type="submit" disabled={pending} className={cn(adminBtn.base, adminBtn.primary)}>
          {pending ? "Salvando…" : "Salvar textos"}
        </button>
      </div>
    </form>
  );
}
