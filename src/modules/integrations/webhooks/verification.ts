/**
 * Validates Meta Webhook GET challenge verification parameters.
 */
export function verifyMetaWebhookChallenge({
  mode,
  verifyToken,
  challenge,
  expectedVerifyToken,
}: {
  mode: string | null;
  verifyToken: string | null;
  challenge: string | null;
  expectedVerifyToken: string | undefined;
}): { ok: boolean; challenge?: string } {
  if (
    mode === "subscribe" &&
    verifyToken &&
    expectedVerifyToken &&
    verifyToken === expectedVerifyToken &&
    challenge
  ) {
    return { ok: true, challenge };
  }

  return { ok: false };
}
