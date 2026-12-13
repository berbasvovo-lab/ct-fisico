"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Upload, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { resourceBySlug, type FieldDef } from "@/lib/admin/resources";
import { deleteRow, saveRow, uploadMedia } from "../actions";
import { Field, fieldClass } from "@/components/site/form-fields";
import { adminBtn, Empty } from "../ui";
import { cn } from "@/lib/utils";

export type Row = { id: string; values: Record<string, string | boolean> };

export function ResourceManager({ resource, rows }: { resource: string; rows: Row[] }) {
  const def = resourceBySlug(resource)!;
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const listFields = def.fields.filter((f) => f.inList);

  const remove = (row: Row) => {
    if (!confirm(`Excluir este ${def.singular}? Esta ação não pode ser desfeita.`)) return;
    start(async () => {
      const r = await deleteRow(resource, row.id);
      if (r.ok) {
        toast.success("Excluído.");
        router.refresh();
      } else toast.error(r.error);
    });
  };

  if (editing) {
    return (
      <RowForm
        resource={resource}
        row={editing === "new" ? null : editing}
        onDone={() => {
          setEditing(null);
          router.refresh();
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      <button type="button" onClick={() => setEditing("new")} className={cn(adminBtn.base, adminBtn.primary, "mb-6")}>
        <Plus className="size-4" aria-hidden /> Adicionar {def.singular}
      </button>
      {rows.length === 0 ? (
        <Empty>Nenhum registro ainda.</Empty>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-coal text-xs uppercase tracking-wider text-mute">
              <tr>
                {listFields.map((f) => (
                  <th key={f.name} scope="col" className="px-4 py-3 font-semibold">
                    {f.label}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.03]">
                  {listFields.map((f) => (
                    <td key={f.name} className="max-w-xs truncate px-4 py-3">
                      <CellValue field={f} value={row.values[f.name]} />
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button type="button" onClick={() => setEditing(row)} className="inline-flex size-9 items-center justify-center text-white/80 hover:text-white" aria-label="Editar">
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button type="button" disabled={pending} onClick={() => remove(row)} className="inline-flex size-9 items-center justify-center text-[#ff8a8e] hover:text-[#ff5a5f]" aria-label="Excluir">
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CellValue({ field, value }: { field: FieldDef; value: string | boolean }) {
  if (field.type === "boolean") {
    if (field.name === "published")
      return value ? (
        <span className="inline-flex items-center gap-1.5 text-[#4ade80]">
          <Eye className="size-4" aria-hidden /> Publicado
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-mute">
          <EyeOff className="size-4" aria-hidden /> Oculto
        </span>
      );
    return <span>{value ? "Sim" : "Não"}</span>;
  }
  if (field.type === "price") return <span>{value ? `R$ ${value}` : <span className="text-mute">Sob consulta</span>}</span>;
  if (field.type === "select") return <span>{field.options?.find((o) => o.value === value)?.label ?? String(value)}</span>;
  if (field.type === "datetime" && value) return <span>{String(value).replace("T", " ")}</span>;
  return <span>{String(value) || <span className="text-mute">—</span>}</span>;
}

function RowForm({ resource, row, onDone, onCancel }: { resource: string; row: Row | null; onDone: () => void; onCancel: () => void }) {
  const def = resourceBySlug(resource)!;
  const [values, setValues] = useState<Record<string, string | boolean>>(
    () => row?.values ?? Object.fromEntries(def.fields.map((f) => [f.name, f.type === "boolean" ? f.name === "active" : f.type === "select" ? (f.options?.[0]?.value ?? "") : ""])),
  );
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [pending, start] = useTransition();

  const set = (name: string, v: string | boolean) => setValues((s) => ({ ...s, [name]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await saveRow(resource, row?.id ?? null, values);
      if (r.ok) {
        toast.success("Salvo. O site é atualizado em instantes.");
        onDone();
      } else {
        setError({ message: r.error, field: r.field });
        if (r.field) document.getElementById(`f-${r.field}`)?.focus();
      }
    });
  };

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6" noValidate>
      <h2 className="display text-3xl">{row ? `Editar ${def.singular}` : `Novo ${def.singular}`}</h2>
      {def.fields.map((f) => (
        <FieldInput key={f.name} field={f} value={values[f.name]} onChange={(v) => set(f.name, v)} error={error?.field === f.name ? error.message : undefined} />
      ))}
      {error && !error.field ? (
        <p role="alert" className="border-l-4 border-red bg-coal p-4 text-sm">
          {error.message}
        </p>
      ) : null}
      <div className="flex gap-3 border-t border-white/10 pt-6">
        <button type="submit" disabled={pending} className={cn(adminBtn.base, adminBtn.primary)}>
          {pending ? "Salvando…" : "Salvar"}
        </button>
        <button type="button" onClick={onCancel} className={cn(adminBtn.base, adminBtn.ghost)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

function FieldInput({ field: f, value, onChange, error }: { field: FieldDef; value: string | boolean; onChange: (v: string | boolean) => void; error?: string }) {
  const id = `f-${f.name}`;
  const common = { id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : f.hint ? `${id}-hint` : undefined };

  if (f.type === "boolean") {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 accent-[#e50914]" />
        <span>
          <span className="font-medium">{f.label}</span>
          {f.hint ? <span className="block text-sm text-mute">{f.hint}</span> : null}
        </span>
      </label>
    );
  }

  const label = f.required ? `${f.label} *` : f.label;
  let input: React.ReactNode;
  switch (f.type) {
    case "textarea":
    case "list":
    case "schedule":
      input = <textarea {...common} rows={f.type === "textarea" ? 6 : 4} value={String(value)} onChange={(e) => onChange(e.target.value)} className={cn(fieldClass, "py-3")} />;
      break;
    case "select":
      input = (
        <select {...common} value={String(value)} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "image":
      input = <MediaInput common={common} value={String(value)} onChange={onChange} />;
      break;
    default:
      input = (
        <input
          {...common}
          type={f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "time" ? "time" : "text"}
          inputMode={f.type === "number" || f.type === "price" ? "decimal" : undefined}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={fieldClass}
        />
      );
  }
  return (
    <Field id={id} label={label} hint={f.hint} error={error}>
      {input}
    </Field>
  );
}

function MediaInput({ common, value, onChange }: { common: { id: string }; value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const isImage = /\.(jpe?g|png|webp|avif|svg)(\?|$)/i.test(value) || value.includes("images.unsplash.com");
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input {...common} type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://…" className={fieldClass} />
        <label className={cn(adminBtn.base, adminBtn.ghost, "min-h-12 shrink-0 cursor-pointer", busy && "pointer-events-none opacity-50")}>
          <Upload className="size-4" aria-hidden /> {busy ? "Enviando…" : "Enviar arquivo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,video/mp4,video/webm"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              const fd = new FormData();
              fd.append("file", file);
              const r = await uploadMedia(fd);
              setBusy(false);
              e.target.value = "";
              if (r.ok) {
                onChange(r.url);
                toast.success("Arquivo enviado.");
              } else toast.error(r.error);
            }}
          />
        </label>
      </div>
      {value && isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-28 w-auto border border-white/10 object-cover" />
      ) : null}
      <p className="text-xs text-mute">Use apenas fotos próprias da academia ou com licença de uso.</p>
    </div>
  );
}
