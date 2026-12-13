import "server-only";

/**
 * Envia a solicitação para um webhook (Make, Zapier, n8n...) — é assim que se
 * conecta Google Agenda, planilhas, CRM ou ferramentas de atendimento sem
 * expor chaves no site. Defina TRIAL_WEBHOOK_URL e/ou LEAD_WEBHOOK_URL.
 */
export async function postWebhook(url: string | undefined, payload: Record<string, unknown>) {
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.WEBHOOK_SECRET ? { "x-webhook-secret": process.env.WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("[webhook] falha ao enviar", err);
  }
}
