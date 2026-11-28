import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifyMetaWebhookChallenge } from "@/modules/integrations/webhooks/verification";
import { verifyMetaSignature } from "@/modules/integrations/webhooks/signature";
import { WebhookProcessor } from "@/modules/integrations/webhooks/processor";

export const dynamic = "force-dynamic";

/**
 * GET — Meta Webhook challenge verification.
 * Meta calls this endpoint when configuring or validating webhook subscriptions.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const verifyToken = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN;

  const result = verifyMetaWebhookChallenge({
    mode,
    verifyToken,
    challenge,
    expectedVerifyToken: expectedToken,
  });

  if (result.ok && result.challenge) {
    return new NextResponse(result.challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json({ error: "Verification failed." }, { status: 403 });
}

/**
 * POST — Meta Webhook event receiver.
 * Handles incoming events from Instagram, Facebook Pages, and WhatsApp Business.
 */
export async function POST(request: NextRequest) {
  // Rate limiting by client IP
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown-ip";
  const rateLimit = checkRateLimit(`webhook:meta:${ip}`, { limit: 120, windowMs: 60 * 1000 });
  if (!rateLimit.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const signatureHeader = request.headers.get("x-hub-signature-256");
  const rawBody = await request.text();

  const secret =
    process.env.META_WEBHOOK_APP_SECRET ||
    process.env.META_APP_SECRET ||
    "";

  const isSignatureValid = verifyMetaSignature({
    rawBody,
    signatureHeader,
    secret,
  });

  if (!isSignatureValid) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 },
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Extract external account identifier for tenant/workspace resolution
  let targetExternalId: string | undefined;
  const entries = Array.isArray(payload.entry) ? (payload.entry as Array<Record<string, unknown>>) : [];
  const firstEntry = entries[0];

  if (firstEntry) {
    const changes = Array.isArray(firstEntry.changes)
      ? (firstEntry.changes as Array<Record<string, unknown>>)
      : [];
    const firstChange = changes[0];
    const value = firstChange && typeof firstChange.value === "object"
      ? (firstChange.value as Record<string, unknown>)
      : undefined;
    const metadata = value && typeof value.metadata === "object"
      ? (value.metadata as Record<string, unknown>)
      : undefined;

    if (metadata && typeof metadata.phone_number_id === "string") {
      targetExternalId = metadata.phone_number_id;
    } else if (typeof firstEntry.id === "string") {
      targetExternalId = firstEntry.id;
    }
  }

  const provider = typeof payload.object === "string" ? payload.object : "meta";
  const externalEventId = firstEntry && typeof firstEntry.id === "string"
    ? `${firstEntry.id}_${(firstEntry.time as number) || Date.now()}`
    : undefined;

  // Persist and queue asynchronously
  await WebhookProcessor.ingest({
    provider,
    externalEventId,
    signatureValid: isSignatureValid,
    payload,
    targetExternalId,
  });

  // Always return 200 to acknowledge receipt to Meta
  return NextResponse.json({ received: true }, { status: 200 });
}
