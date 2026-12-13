import { NextResponse } from "next/server";
import { leadSchema, fieldErrors } from "@/lib/schemas";
import { publicClient } from "@/lib/supabase/clients";
import { postWebhook } from "@/lib/webhook";

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;

  const db = publicClient();
  let stored = false;
  let couponValid: boolean | null = null;

  if (db) {
    if (d.couponCode) {
      const { data } = await db.rpc("check_coupon", { p_code: d.couponCode });
      couponValid = Array.isArray(data) && data.length > 0;
    }
    const { error } = await db.from("leads").insert({
      kind: d.kind,
      name: d.name,
      phone: d.phone,
      email: d.email || null,
      interest: d.interest,
      message: d.message,
      referred_by: d.referredBy,
      campaign_slug: d.campaignSlug,
      coupon_code: couponValid ? d.couponCode.toUpperCase() : "",
      source: d.source,
      medium: d.medium,
      utm_campaign: d.campaign,
      consent: true,
    });
    if (error) console.error("[lead] insert", error.message);
    else stored = true;
  }

  await postWebhook(process.env.LEAD_WEBHOOK_URL, {
    type: "lead",
    kind: d.kind,
    name: d.name,
    phone: d.phone,
    email: d.email,
    interest: d.interest,
    message: d.message,
    referredBy: d.referredBy,
    campaign: d.campaignSlug,
    source: d.source,
  });

  return NextResponse.json({ ok: true, stored, couponValid });
}
