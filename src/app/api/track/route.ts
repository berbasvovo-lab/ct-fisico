import { NextResponse } from "next/server";
import { trackSchema } from "@/lib/schemas";
import { publicClient } from "@/lib/supabase/clients";

/** Recebe eventos anônimos (sem IP, sem dados pessoais) após consentimento. */
export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = trackSchema.safeParse(json);
  if (!parsed.success) return new NextResponse(null, { status: 204 });

  const db = publicClient();
  if (db) {
    const d = parsed.data;
    const { error } = await db.from("analytics_events").insert({
      event: d.event,
      label: d.label,
      path: d.path,
      source: d.source,
      medium: d.medium,
      campaign: d.campaign,
      session_id: d.sessionId,
    });
    if (error) console.error("[track]", error.message);
  }
  return new NextResponse(null, { status: 204 });
}
