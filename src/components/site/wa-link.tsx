"use client";

import { track, type TrackEvent } from "@/lib/analytics-client";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface Props extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  message: string;
  /** Rótulo do evento (ex.: "hero", "plano-mensal"). */
  label: string;
  event?: TrackEvent;
}

/** Link de WhatsApp com mensagem pronta e rastreamento de clique. */
export function WaLink({ message, label, event = "whatsapp_click", className, onClick, children, ...rest }: Props) {
  return (
    <a
      href={waLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(className)}
      onClick={(e) => {
        track(event, label);
        if (event !== "whatsapp_click") track("whatsapp_click", label);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

export function TrackedLink({ label, event = "cta_click", onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { label: string; event?: TrackEvent }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, label);
        onClick?.(e);
      }}
    />
  );
}
