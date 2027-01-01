# Portal aggregates · isolated review

The separate POST handler shares the owner overview's definitions. Only
aggregate counts leave FlashMedic. Account classification runs on the product
server. Portal cannot retrieve directory records, learner answers or messages.
There is no browser integration, visitor tracking or new app login requirement.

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
Production logs may contain at most one fixed `portal_aggregates_denied_*`
category per valid request MAC when access is denied. They never contain
identities, MACs, keys, nonces, raw headers, request bodies, URLs, source
counts, or provider error messages. Invalid-MAC, preview and review requests
do not log a category; all denial responses remain the same empty 404.

Account counts cover at most ten pages of 1,000 Auth records. A continuation
token marks the result as partial. Sign-ins and creation use 30 rolling days.
Module totals cover synced answers, including individual questions within a
case. Flashcard totals count synced attempt events. Weekly counts use only
the current Copenhagen ISO week. The support count covers new requests.

The production route defaults to Auth-only reporting. Firestore activity,
weekly and support counts remain unavailable without attempting queries until
`FM_PORTAL_FIRESTORE_COUNTS=enabled` is separately configured after verifying
existing IAM and required indexes. This does not disable the transactional
backend replay guard or alter the native owner overview. No additional
permission or index is required for Auth-only reporting.

When separately enabled, the adapter uses at most nine Firestore aggregate queries per overview.
Each query limits matching rows to 10,001. Row 10,001 makes that metric
unavailable. The adapter returns a module sum only when every stored device
has a numeric counter within the permitted range. An empty device group,
missing index, failed read or incomplete field coverage yields unavailable
for affected totals. A complete sum of explicit zeroes remains zero. Portal
has no document-level fallback. The existing four-week owner page is unchanged.

The independent account hold policy has no endpoint or write capability.
A separate trusted binding, durable operation, captured revision and product
owner confirmation would be required. Disabling an account and revoking
refresh tokens alone cannot confirm existing ID-token invalidation. Guest
learning remains independent.

The separate test entry point uses `demo-flashmedic`, the review issuer and
a reserved .invalid URL inside a Request object. Only the test process can
call it. The loopback runner supplies synthetic services. The deployed POST
handler is bound to the production protocol and rejects the demo contract.
