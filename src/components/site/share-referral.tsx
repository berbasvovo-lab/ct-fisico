"use client";

import { useState } from "react";
import { useClientValue } from "@/lib/use-client-value";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { business } from "@/config/business";
import { track } from "@/lib/analytics-client";
import { Field, fieldClass } from "./form-fields";
import { WhatsappIcon, btn } from "./ui-bits";
import { cn } from "@/lib/utils";

/** Gera a mensagem de indicação (o link leva utm_source=indicacao, sem dados pessoais na URL). */
export function ShareReferral() {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const origin = useClientValue(() => location.origin, "");
  const url = `${origin}/indique?utm_source=indicacao&utm_medium=referral`;
  const text = `Bora treinar comigo na ${business.name}, em ${business.address.city}? Deixa seu contato aqui${name.trim() ? ` e diz que foi indicação de ${name.trim()}` : ""}: ${url}`;

  return (
    <div className="space-y-4">
      <Field id="ref-name" label="Seu nome">
        <input id="ref-name" className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </Field>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("cta_click", "indicacao-whatsapp")}
          className={cn(btn.base, btn.primary)}
        >
          <WhatsappIcon className="size-5" /> Enviar pelo WhatsApp
        </a>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              toast.success("Mensagem copiada.");
              track("cta_click", "indicacao-copiar");
              setTimeout(() => setCopied(false), 2500);
            } catch {
              toast.error("Não foi possível copiar. Selecione e copie a mensagem manualmente.");
            }
          }}
          className={cn(btn.base, btn.ghost)}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} Copiar mensagem
        </button>
      </div>
    </div>
  );
}
