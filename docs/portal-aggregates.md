# Portal aggregates · isolated review

The separate POST handler reads only the existing owner overview. It cannot
read the directory, learner answers or messages on behalf of Portal. There is
no browser integration, visitor tracking or new app login requirement.

Both ends default to off. Vercel previews reject all requests, including
signed ones. Synthetic tests use in-process requests with stubbed providers.
No production permission, environment, database or rule changes are included.

Before separately approving any activation, verify the production target,
server workload identity, current owner binding in both systems and privacy
notice. The required product settings are FM_PORTAL_AGGREGATES, a dedicated
random 32-byte FM_PORTAL_AGGREGATE_KEY encoded in lower-case hex and the
existing explicit FLASHMEDIC_ADMIN_UID. The configured owner must be an
active, verified product account with the same verified Portal OTP subject.
An email-only admin configuration is insufficient. Never reuse launch,
Firebase, identity or browser keys.

A request MAC binds scope, owner proof, role, nonce, issuer, audience,
environment, project, day selection and a 20-second timestamp tolerance.
Only eight reads per minute can acquire a slot in the single backend-only
portalAggregateGuards/overview guard. This requires separate approval for
the restricted write and its backup retention. The document retains at
most eight random nonce digests and expiry times. Expired entries have
no effect and are pruned on the next accepted request. No UID is stored.
There is no automatic retry. The response MAC binds the request nonce and
the aggregate projection. Product reads time out after 3.5 seconds.

Account counts are current snapshots with the existing scan cap. Sign-ins
and creation use 30 rolling days. Module and flashcard attempts are synced
lifetime totals. Weekly counts use the current Copenhagen ISO week. The
support count covers new requests. A missing source stays unavailable.

The independent account hold policy has no endpoint or write capability.
A separate trusted binding, durable operation, captured revision and product
owner confirmation would be required. Disabling an account and revoking
refresh tokens alone cannot confirm existing ID-token invalidation. Guest
learning remains independent.
