import { NextResponse } from "next/server";
import { trialSchema, fieldErrors } from "@/lib/schemas";
import { publicClient } from "@/lib/supabase/clients";
import { getContent } from "@/lib/content/get-content";
import { bookableTimes, nowInSaoPaulo } from "@/lib/hours";
import { postWebhook } from "@/lib/webhook";

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = trialSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;

  // Revalida no servidor: data futura e horário dentro do funcionamento.
  const content = await getContent();
  const modality = content.modalities.find((m) => m.name === d.modality);
  const allowed = bookableTimes(d.date, content.hours, content.specialHours, modality?.schedule ?? [], nowInSaoPaulo());
  if (d.date < nowInSaoPaulo().isoDate) {
    return NextResponse.json({ ok: false, errors: { date: "Escolha uma data a partir de hoje." } }, { status: 400 });
  }
  if (!allowed.includes(d.time)) {
    return NextResponse.json({ ok: false, errors: { time: "Esse horário não está disponível nessa data." } }, { status: 400 });
  }

  const db = publicClient();
  let stored = false;
  if (db) {
    const { error } = await db.from("trial_requests").insert({
      name: d.name,
      phone: d.phone,
      modality: d.modality,
      preferred_date: d.date,
      preferred_time: d.time,
      source: d.source,
      medium: d.medium,
      utm_campaign: d.campaign,
      consent: true,
    });
    if (error?.code === "23505") {
      return NextResponse.json({ ok: true, stored: true, duplicate: true });
    }
    if (error) {
      console.error("[trial] insert", error.message);
    } else {
      stored = true;
    }
  }

  await postWebhook(process.env.TRIAL_WEBHOOK_URL, {
    type: "trial_request",
    name: d.name,
    phone: d.phone,
    modality: d.modality,
    date: d.date,
    time: d.time,
    timezone: "America/Sao_Paulo",
    source: d.source,
  });

  return NextResponse.json({ ok: true, stored, duplicate: false });
}
