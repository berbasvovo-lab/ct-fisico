"use client";

/**
 * Consentimento (LGPD) + atribuição de origem + rastreamento de conversões.
 * - A escolha de consentimento fica num cookie técnico (sem dados pessoais).
 * - A origem da visita (utm/referrer) fica no sessionStorage da aba.
 * - Nada é enviado antes do consentimento de "estatísticas".
 */

export interface Consent {
  analytics: boolean;
  marketing: boolean;
  v: 1;
}

const COOKIE = "site_consent";
export const CONSENT_EVENT = "site:consent";

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) as Consent;
    return parsed.v === 1 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveConsent(c: Omit<Consent, "v">) {
  const value: Consent = { ...c, v: 1 };
  const maxAge = 60 * 60 * 24 * 180; // 6 meses
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${maxAge}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export interface Attribution {
  source: string;
  medium: string;
  campaign: string;
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return { source: "", medium: "", campaign: "" };
  const KEY = "site_attr";
  const stored = sessionStorage.getItem(KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as Attribution;
    } catch {
      /* segue */
    }
  }
  const p = new URLSearchParams(location.search);
  let source = p.get("utm_source") ?? (p.get("ref") ? "indicacao" : "");
  let medium = p.get("utm_medium") ?? "";
  if (!source && p.get("gclid")) { source = "google"; medium = "cpc"; }
  if (!source && p.get("fbclid")) { source = "facebook"; medium = medium || "social"; }
  if (!source && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (host && host !== location.hostname) {
        source = host;
        medium = /google|bing|duckduckgo|yahoo/.test(host) ? "organic" : /instagram|facebook|tiktok|youtube|whatsapp|t\.co|linkedin/.test(host) ? "social" : "referral";
      }
    } catch {
      /* referrer inválido */
    }
  }
  if (!source && p.get("src") === "qr") { source = "qrcode"; medium = "offline"; }
  const attr = { source: (source || "direto").slice(0, 120), medium: (medium || "").slice(0, 120), campaign: (p.get("utm_campaign") ?? "").slice(0, 120) };
  sessionStorage.setItem(KEY, JSON.stringify(attr));
  return attr;
}

function sessionId() {
  const KEY = "site_sid";
  let id = sessionStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID().replace(/-/g, "");
    sessionStorage.setItem(KEY, id);
  }
  return id;
}

export type TrackEvent = "page_view" | "whatsapp_click" | "plan_interest" | "trial_request" | "lead" | "cta_click";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const GA_EVENT: Record<TrackEvent, string> = {
  page_view: "page_view",
  whatsapp_click: "contact",
  plan_interest: "select_item",
  trial_request: "generate_lead",
  lead: "generate_lead",
  cta_click: "select_content",
};

export function track(event: TrackEvent, label = "") {
  if (typeof window === "undefined") return;
  const consent = readConsent();
  if (!consent?.analytics) return;

  const attr = getAttribution();
  const body = JSON.stringify({
    event,
    label: label.slice(0, 120),
    path: location.pathname.slice(0, 300),
    ...attr,
    sessionId: sessionId(),
  });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  } catch {
    /* rastreamento nunca quebra a página */
  }

  if (event !== "page_view") window.gtag?.("event", GA_EVENT[event], { event_label: label });
  if (consent.marketing && (event === "trial_request" || event === "lead")) window.fbq?.("track", "Lead", { content_name: label });
  if (consent.marketing && event === "whatsapp_click") window.fbq?.("track", "Contact", { content_name: label });
}
