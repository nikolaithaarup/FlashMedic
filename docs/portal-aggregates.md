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

For replay-guard exceptions only, the production adapter now reports a fixed
`portal_aggregates_denied_claim_exception_<phase>_<known-status>` category.
The phase is the last observed stage of the existing SDK transaction:
`initialize` (before callback), `read` (document reference and transactional
read, including the SDK's lazy transaction start), `prepare` (bounded guard
validation/queuing), or `finish` (the SDK's final commit/rollback or retry
bookkeeping). It is not a trace of a provider RPC and retries can reset the
phase. The suffix is one of `grpc_1`–`grpc_16`, selected known HTTP statuses
(`http_400`, `http_401`, `http_403`, `http_404`, `http_408`, `http_409`,
`http_412`, `http_429`, `http_500`, `http_502`, `http_503`, `http_504`) or
`unknown`. It is derived exclusively from an own numeric status/code value
or a known HTTP status value on the error's response, never from a message,
stack or arbitrary provider string. No error object is passed to the logger.
A deadline still wins over a late exception; the response and security gates
are unchanged; no transaction failure is converted to success.

The [Native Firestore IAM table](https://docs.cloud.google.com/firestore/native/docs/security/iam#required_permissions_for_api_methods)
lists document get, transaction begin/rollback, and commit create/update as
the required permissions for the guard. Aggregate queries require get and
list separately. A successful WIF token alone does not establish that the
transaction reached Firestore or was authorized. The pinned Firestore 7.11.6
[client transport](https://raw.githubusercontent.com/googleapis/nodejs-firestore/v7.11.6/dev/src/index.ts)
and [transaction implementation](https://raw.githubusercontent.com/googleapis/nodejs-firestore/v7.11.6/dev/src/transaction.ts)
support REST transactions, with the initial read opening a lazy transaction.
The same product client also serves support and weekly score transactions;
source inspection does not prove a successful production operation. No
credential, role, transport, permission or rule is changed here. The actual
POST entry point is tested using only a synthetic SDK connection; the pinned
REST transaction is checked against the local demo Firestore emulator,
never a real project or WIF token.

The pinned authentication-library interoperability fault was reproduced locally:
`google-auth-library` 11.3.4 returns WHATWG `Headers`, while `google-gax`
4.6.1 (under Firestore 7.11.6) spreads auth headers as an object, dropping
Authorization. The transport-only `createFirestoreRestAuth` adapter converts
those headers into own enumerable string fields for the Firestore REST client.
The original external account client, scope, Firebase Admin credential, token
cache, project binding, IAM and guard transaction remain unchanged. The loopback
regression reproduces the original read-stage grpc7 error and verifies an
actual SDK guard read+commit with the adapter and a synthetic cached token.
No external provider call or live permission test is part of that regression.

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
