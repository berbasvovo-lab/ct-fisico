"use client";

import { useEffect, useState } from "react";
import type { OpeningHours, SpecialHours } from "@/lib/content/types";
import { fmtDuration, openStatus, type OpenStatus } from "@/lib/hours";
import { cn } from "@/lib/utils";

/** Indicador "Aberto/Fechado" ao vivo (fuso America/Sao_Paulo). */
export function useOpenStatus(hours: OpeningHours[], special: SpecialHours[]) {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const update = () => setStatus(openStatus(hours, special));
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [hours, special]);
  return status;
}

export function OpenBadge({
  hours,
  special,
  className,
  withCountdown = false,
  stacked = false,
}: {
  hours: OpeningHours[];
  special: SpecialHours[];
  className?: string;
  withCountdown?: boolean;
  /** Situação e próximo horário em duas linhas. */
  stacked?: boolean;
}) {
  const s = useOpenStatus(hours, special);
  return (
    <span className={cn("inline-flex items-center gap-2", className)} aria-live="polite">
      <span
        aria-hidden
        className={cn(
          "relative inline-block size-2.5 shrink-0 rounded-full",
          s === null ? "bg-white/30" : s.open ? "bg-[#22c55e]" : "bg-[#ef4444]",
        )}
      >
        {s?.open ? <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e]/60 motion-reduce:hidden" /> : null}
      </span>
      {stacked && s ? (
        <span>
          <span className="block">{s.state}</span>
          <span className="block text-sm font-medium normal-case text-mute">{s.next}</span>
        </span>
      ) : (
        <span>
          {s === null ? "Verificando horário…" : s.label}
          {withCountdown && s && s.minutesUntilChange !== null ? (
            <span className="whitespace-nowrap text-mute"> · {s.open ? "fecha em" : "faltam"} {fmtDuration(s.minutesUntilChange)}</span>
          ) : null}
        </span>
      )}
    </span>
  );
}
