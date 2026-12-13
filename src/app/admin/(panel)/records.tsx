"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deletePersonalData, setLeadStatus, setTrialStatus } from "./actions";
import { WhatsappIcon } from "@/components/site/ui-bits";

export function StatusSelect({ kind, id, value, options }: { kind: "trial" | "lead"; id: string; value: string; options: { value: string; label: string }[] }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <select
      aria-label="Status"
      defaultValue={value}
      disabled={pending}
      onChange={(e) => {
        const v = e.target.value;
        start(async () => {
          const r = kind === "trial" ? await setTrialStatus(id, v) : await setLeadStatus(id, v);
          if (r.ok) {
            toast.success("Status atualizado.");
            router.refresh();
          } else toast.error(r.error);
        });
      }}
      className="min-h-9 border border-white/15 bg-ink px-2 text-sm text-white"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function ContactButtons({ kind, id, phone, message }: { kind: "trial" | "lead"; id: string; phone: string; message: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const number = phone.startsWith("55") ? phone : `55${phone}`;
  return (
    <span className="inline-flex items-center gap-1">
      <a
        href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex size-9 items-center justify-center text-[#4ade80] hover:text-white"
        aria-label="Responder pelo WhatsApp"
        title="Responder pelo WhatsApp"
      >
        <WhatsappIcon className="size-4" />
      </a>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm("Excluir definitivamente os dados desta pessoa (pedido de exclusão pela LGPD)? Esta ação não pode ser desfeita.")) return;
          start(async () => {
            const r = await deletePersonalData(kind, id);
            if (r.ok) {
              toast.success("Dados excluídos.");
              router.refresh();
            } else toast.error(r.error);
          });
        }}
        className="inline-flex size-9 items-center justify-center text-[#ff8a8e] hover:text-[#ff5a5f]"
        aria-label="Excluir dados"
        title="Excluir dados"
      >
        <Trash2 className="size-4" aria-hidden />
      </button>
    </span>
  );
}
