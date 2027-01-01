import { getAdminServices } from "../src/server/firebaseAdmin";
import { readPortalOverview } from "../src/server/adminStore";
import { claimWindow, servePortalAggregates } from "../src/server/portalAggregates";

// Separate from /api/admin. No Firebase credentials, directory, support text,
// historical answers or write permissions are delegated to Portal.
export async function POST(request: Request) {
  return servePortalAggregates(request, {
    enabled: process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST
      ? undefined : process.env.FM_PORTAL_AGGREGATES,
    environment: process.env.VERCEL_ENV,
    projectId: process.env.GCP_PROJECT_ID,
    key: process.env.FM_PORTAL_AGGREGATE_KEY,
    ownerUid: process.env.FLASHMEDIC_ADMIN_UID,
  }, () => {
    const { auth, db } = getAdminServices();
    return {
      projectId: auth.app.options.projectId ?? "",
      async isOwnerActive(uid) {
        const owner = await auth.getUser(uid);
        return owner.uid === uid && owner.emailVerified && !owner.disabled;
      },
      claim: hash => db.runTransaction(async tx => {
        const ref = db.doc("portalAggregateGuards/overview");
        const current = await tx.get(ref);
        const window = claimWindow(current.exists ? current.get("window") : {}, hash, Date.now());
        if (!window) return false;
        tx.set(ref, { window });
        return true;
      }, { maxAttempts: 2 }),
      // Existing product IAM may permit the replay guard but not aggregate
      // queries. Keep those separate and do not probe known-denied sources.
      overview: () => readPortalOverview(auth, db, new Date(), process.env.FM_PORTAL_FIRESTORE_COUNTS === "enabled"),
    };
  }, category => console.warn("portal_aggregates_denied_" + category));
}
