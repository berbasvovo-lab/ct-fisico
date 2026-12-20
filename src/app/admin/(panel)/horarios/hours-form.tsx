"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveHours } from "../actions";
import { WEEKDAYS } from "@/lib/hours";
import { fieldClass } from "@/components/site/form-fields";
import { adminBtn } from "../ui";
import { cn } from "@/lib/utils";

type H = { weekday: number; opens: string; closes: string; opens2: string | null; closes2: string | null; closed: boolean };

export function HoursForm({ initial }: { initial: H[] }) {
  const [hours, setHours] = useState(initial);
  const [pending, start] = useTransition();
  const upd = (i: number, patch: Partial<H>) => setHours((hs) => hs.map((h, j) => (j === i ? { ...h, ...patch } : h)));
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveHours(hours);
          if (r.ok) toast.success("Horários salvos.");
          else toast.error(r.error);
        });
      }}
      className="max-w-3xl"
    >
      <div className="divide-y divide-white/10 border border-white/10">
        {order.map((wd) => {
          const i = hours.findIndex((h) => h.weekday === wd);
          const h = hours[i];
          return (
            <fieldset key={wd} className="grid grid-cols-[7rem_1fr] items-center gap-3 p-4 sm:grid-cols-[9rem_auto_1fr_1fr]">
              <legend className="sr-only">{WEEKDAYS[wd]}</legend>
              <span className="font-medium" aria-hidden>
                {WEEKDAYS[wd]}
              </span>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-5 accent-brand" checked={h.closed} onChange={(e) => upd(i, { closed: e.target.checked })} />
                Fechado
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="w-12 text-mute">Abre</span>
                <input type="time" disabled={h.closed} value={h.opens} onChange={(e) => upd(i, { opens: e.target.value })} className={cn(fieldClass, "min-h-10")} />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="w-12 text-mute">Fecha</span>
                <input type="time" disabled={h.closed} value={h.closes} onChange={(e) => upd(i, { closes: e.target.value })} className={cn(fieldClass, "min-h-10")} />
              </label>
              <label className="flex items-center gap-2 text-sm sm:col-start-3">
                <span className="w-12 text-mute">Reabre</span>
                <input type="time" disabled={h.closed} value={h.opens2 ?? ""} onChange={(e) => upd(i, { opens2: e.target.value || null })} className={cn(fieldClass, "min-h-10")} />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="w-12 text-mute">Fecha</span>
                <input type="time" disabled={h.closed} value={h.closes2 ?? ""} onChange={(e) => upd(i, { closes2: e.target.value || null })} className={cn(fieldClass, "min-h-10")} />
              </label>
            </fieldset>
          );
        })}
      </div>
      <button type="submit" disabled={pending} className={cn(adminBtn.base, adminBtn.primary, "mt-6")}>
        {pending ? "Salvando…" : "Salvar horários"}
      </button>
    </form>
  );
}
