"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CONSENT_EVENT, readConsent, saveConsent, track, type Consent } from "@/lib/analytics-client";
import { btn } from "./ui-bits";
import { cn } from "@/lib/utils";

const GA_ID = process.env.NEXT_PUBLIC_GA4_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/**
 * Banner de consentimento (LGPD) + carregamento condicional de GA4 e Meta Pixel.
 * Nenhum script de terceiros é carregado antes do aceite da categoria.
 */
function subscribeConsent(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
}
const consentCookie = () => document.cookie.split("; ").find((c) => c.startsWith("ctf_consent=")) ?? "";

export function ConsentManager() {
  // null = ainda no servidor/hidratação; "" = sem escolha salva.
  const raw = useSyncExternalStore(subscribeConsent, consentCookie, () => null);
  const consent: Consent | null = useMemo(() => (raw ? readConsent() : null), [raw]);
  const ready = raw !== null;
  const [reopened, setReopened] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [draft, setDraft] = useState({ analytics: true, marketing: false });
  const pathname = usePathname();

  useEffect(() => {
    const reopen = () => {
      setReopened(true);
      setCustomize(true);
    };
    window.addEventListener("ctf:open-consent", reopen);
    return () => window.removeEventListener("ctf:open-consent", reopen);
  }, []);

  // Página vista (painel próprio + GA4) a cada navegação, só com consentimento.
  useEffect(() => {
    if (!consent?.analytics) return;
    track("page_view");
    window.gtag?.("event", "page_view", { page_path: pathname });
  }, [pathname, consent?.analytics]);

  const choose = (c: { analytics: boolean; marketing: boolean }) => {
    saveConsent(c);
    setReopened(false);
  };
  const showBanner = ready && (consent === null || reopened);

  return (
    <>
      {GA_ID && consent?.analytics ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
gtag('consent','default',{ad_storage:'${consent.marketing ? "granted" : "denied"}',ad_user_data:'${consent.marketing ? "granted" : "denied"}',ad_personalization:'${consent.marketing ? "granted" : "denied"}',analytics_storage:'granted'});
gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false,anonymize_ip:true});gtag('event','page_view',{page_path:location.pathname});`}
          </Script>
        </>
      ) : null}
      {PIXEL_ID && consent?.marketing ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {showBanner ? (
        <div role="dialog" aria-modal="false" aria-labelledby="consent-title" className="fixed inset-x-3 bottom-[5.5rem] z-[60] mx-auto max-w-3xl border border-white/15 bg-coal p-5 shadow-2xl md:bottom-6 md:p-6">
          <p id="consent-title" className="sub text-lg font-semibold uppercase text-white">Sua privacidade</p>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Usamos cookies essenciais para o site funcionar. Com sua permissão, também medimos visitas (estatísticas) e o desempenho de anúncios (marketing).
            Saiba mais na <Link href="/politica-de-privacidade" className="text-white underline underline-offset-2">Política de Privacidade</Link>.
          </p>
          {customize ? (
            <fieldset className="mt-4 space-y-3">
              <legend className="sr-only">Categorias de cookies</legend>
              <label className="flex items-start gap-3 text-sm text-white/90">
                <input type="checkbox" checked disabled className="mt-0.5 size-5 accent-[#e50914]" />
                <span><strong className="text-white">Essenciais</strong> — necessários para o funcionamento. Sempre ativos.</span>
              </label>
              <label className="flex items-start gap-3 text-sm text-white/90">
                <input type="checkbox" checked={draft.analytics} onChange={(e) => setDraft((d) => ({ ...d, analytics: e.target.checked }))} className="mt-0.5 size-5 accent-[#e50914]" />
                <span><strong className="text-white">Estatísticas</strong> — contagem anônima de visitas e cliques (painel da academia e Google Analytics).</span>
              </label>
              <label className="flex items-start gap-3 text-sm text-white/90">
                <input type="checkbox" checked={draft.marketing} onChange={(e) => setDraft((d) => ({ ...d, marketing: e.target.checked }))} className="mt-0.5 size-5 accent-[#e50914]" />
                <span><strong className="text-white">Marketing</strong> — mede resultados de anúncios (Meta Pixel, Google Ads).</span>
              </label>
            </fieldset>
          ) : null}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            {customize ? (
              <button type="button" onClick={() => choose(draft)} className={cn(btn.base, btn.primary, "min-h-11")}>
                Salvar escolhas
              </button>
            ) : (
              <>
                <button type="button" onClick={() => choose({ analytics: true, marketing: true })} className={cn(btn.base, btn.primary, "min-h-11")}>
                  Aceitar todos
                </button>
                <button type="button" onClick={() => choose({ analytics: false, marketing: false })} className={cn(btn.base, btn.ghost, "min-h-11")}>
                  Só essenciais
                </button>
                <button type="button" onClick={() => setCustomize(true)} className="min-h-11 px-4 text-sm text-white underline underline-offset-4">
                  Personalizar
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ConsentSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("ctf:open-consent"))} className={className}>
      Preferências de cookies
    </button>
  );
}
