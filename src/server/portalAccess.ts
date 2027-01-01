/**
 * Product-local review policy only. No HTTP adapter or write credentials.
 * The product must resolve these inputs from its trusted owner session, approved
 * identity binding and authoritative access state under an operation lock.
 */
type FlashMedicAccount = {
  project: string;
  uid: string;
  verifiedOtpPortalUid: string | null;
  emailVerified: boolean;
  revision: string;
  disabled: boolean;
  refreshRevoked: boolean;
  outstandingIdTokensRejected: boolean;
};
type Request = {
  action: "hold-flashmedic";
  uid: string;
  expectedRevision: string;
  confirmed: true;
};

export function nextFlashMedicAccessStep(
  actor: { verifiedOwnerUid: string; platformOperator: boolean }, target: FlashMedicAccount, request: Request,
) {
  if (!actor.platformOperator || !actor.verifiedOwnerUid || actor.verifiedOwnerUid === target.uid ||
      request.action !== "hold-flashmedic" || request.confirmed !== true) return "denied";
  if (target.project !== "flashmedic-edf96" || !target.emailVerified || !target.uid ||
      target.uid === "local-guest" || target.uid !== request.uid ||
      target.verifiedOtpPortalUid !== target.uid) return "unlinked";
  if (!request.expectedRevision || request.expectedRevision !== target.revision) return "conflict";
  if (!target.disabled) return "disable-product-account";
  if (!target.refreshRevoked) return "revoke-refresh-tokens";
  // A disabled Firebase account may still have usable, unexpired ID tokens.
  if (!target.outstandingIdTokensRejected) return "await-token-invalidation";
  return "confirmed";
}
