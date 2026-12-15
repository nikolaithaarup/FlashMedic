# Dependency review for the theory depth batch

Recorded **2026-12-15, Europe/Copenhagen**. This is a dependency inventory and advisory triage, not a penetration test or security approval.

## Audited input and result

- Repository checkpoint: `2b57e3b63e21feb972b38b70f24608ac6dea8f14`, branch `feature/theory-depth-and-scenarios`, with the current learning changes in progress.
- `package-lock.json` SHA-256: **`11ab1082d078cff90ad825e84ca4382d1d79047997ffb80fb65b9cb334697a24`**.
- Command: `npm audit --json`, using the live registry. The request completed successfully; its non-zero exit reflected reported vulnerabilities.
- No dependency remediation has run: no upgrades, lockfile changes, `npm audit fix`, or exploit demonstrations. This learning batch changes no dependency versions and retains the public theory release hold; theory-enabled builds remain protected review builds.

| Audit metadata | Count |
| --- | ---: |
| Critical | 3 |
| High | 20 |
| Moderate | 37 |
| Low / informational | 0 / 0 |
| Total affected package entries | **60** |

The report contains 22 packages with their own advisory records and 38 entries inheriting findings through dependencies. Counts are affected package entries, not independent vulnerabilities or proven exploitable application paths. They supersede the earlier CI install summary of 39 findings. Dependency metadata was: total 1,225; production 934; development 260; optional 82; peer 0; optional peer 0. Those categories overlap and should not be summed.

## Application and API dependency paths

Versions below are those in the audited lockfile. A path in the dependency graph does not establish that the vulnerable operation accepts attacker-controlled input in production.

| Package / severity | Observed path and exposure limits | Fix candidate and constraint |
| --- | --- | --- |
| `decode-uri-component` 0.2.2 / high | Expo Router / React Navigation → `query-string` 7.1.3. Navigation is used by the client. Malformed percent decoding can consume excessive CPU; actual input reachability was not demonstrated. [Advisory](https://github.com/advisories/GHSA-qr28-fpjm-wq7f). | 0.5.1 is outside the parent's `^0.2.2` range. Update the parent or validate an explicit override. |
| `re2js` 2.8.6 / high | Firebase Firestore's browser entry directly imports it. The advisory requires enabled lookbehinds with particular repeated-match APIs; that operation was not established in the app. [Registry-linked advisory](https://github.com/advisories/GHSA-gg6h-894w-4m9c); upstream page was unavailable through browsing during this review. | 2.8.7 fits Firestore's `^2.8.3` range. |
| `@fastify/busboy` 3.2.0 / high | Firebase Admin uses it in multipart **response** parsing. Inspection did not establish an application upload endpoint using it. [High advisory](https://github.com/advisories/GHSA-x8mw-p69m-v3mx); [later moderate fix](https://github.com/advisories/GHSA-gxm5-99cw-xjw9). | 3.2.2 covers the current set and fits `^3.0.0`. |
| `@grpc/grpc-js` 1.14.4 and 1.9.16 / high | API-side Google Firestore / GAX uses 1.14.4; Firebase Firestore's Node export uses 1.9.16. The API constructs an outgoing client with `preferRest: true`. The advisory's gRPC server authentication configuration was not established. Browser and Node exports differ. [Advisory](https://github.com/advisories/GHSA-m9gg-hp2v-232j). | 1.14.5 fits GAX's `^1.10.9`. Patched 1.13.6 / 1.14.5 are outside Firebase's `~1.9.0` pin; that copy needs parent-level remediation. |
| `websocket-driver` 0.7.5 / critical | Firebase Realtime Database → Faye, also present through Firebase Admin. App imports reviewed use Auth/Firestore. The critical advisory targets a server accepting legacy draft75/76 client connections; that server path was not established. [Critical advisory](https://github.com/advisories/GHSA-v36f-rjg3-3v46); [0.8.3 follow-up](https://github.com/advisories/GHSA-pgmr-8h6h-x8vv). | 0.8.3 covers the current set and fits Faye's `>=0.5.1`. The 0.x transition still requires integration testing. |
| `cross-spawn` 7.0.6 / critical | Expo/ESLint tooling **and** API dependency `@vercel/oidc → @vercel/cli-exec → execa`. The critical issue concerns Windows batch execution with untrusted arguments. CI runs Ubuntu; the local CLI-helper path is distinct from Vercel's normal token path. No matching exploit path was demonstrated. [Critical advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m); [7.1.1 follow-up](https://github.com/advisories/GHSA-w3gc-668g-rf8f). | 7.1.1 fits existing `^7` ranges. |

The high entries for Firebase, Firestore compatibility, rules-unit-testing, Expo Router, React Navigation and query-string include inherited findings; they are not additional independently verified application vulnerabilities.

## Build and development tooling

These paths are concentrated in Expo CLI, Metro, React Native development tools and lint tooling. Artifact-level exclusion was not proved. Packages marked `dev: false` can still be build tools because Expo/React Native bring them through production dependencies; `npm audit --omit=dev` alone cannot distinguish shipped code.

| Installed package / severity | Patch candidate covering the current advisory set | Primary reference / constraint |
| --- | --- | --- |
| `shell-quote` 1.10.0 / critical | 1.11.0 | React DevTools dependency; fits `^1.6.1`. Requires particular comment/line-terminator input followed by shell execution. [Advisory](https://github.com/advisories/GHSA-pqg4-j6r4-53mv). |
| `brace-expansion` 1.1.18 / 2.1.4 / 5.0.9 / high | 1.1.21 / 2.1.7 / 5.0.12 | Within parent ranges. [High advisory](https://github.com/advisories/GHSA-qhr7-859c-m2p7); [later fix](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr). |
| `compression` 1.8.1 / high | 1.8.2 | Within parent range. [Advisory](https://github.com/advisories/GHSA-vc2v-76pw-4v95). |
| `node-forge` 1.4.0 / high | 1.4.4 | Within parent ranges. [Signature advisory](https://github.com/advisories/GHSA-6qrw-m8cv-hcxf); [release](https://github.com/digitalbazaar/forge/releases/tag/v1.4.4). |
| `source-map-js` 1.2.1 / high | 1.2.2 | Within parent range. [Advisory](https://github.com/advisories/GHSA-68fv-2mgg-jv7q). |
| `undici` 6.28.0 / high | 6.29.1 | Within parent range. The cited TLS issue concerns the function-valued `tls` option, not all default TLS verification. [Advisory](https://github.com/advisories/GHSA-2m5v-pch6-74hx). |
| `ws` 6.2.6 / 7.5.13 / 8.21.3 / high | 6.2.7 / 7.5.14 / 8.23.0 | Within parent ranges. [Advisory](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). |
| `tar` 7.5.22 / high | 8.0.2 | **Outside** Expo CLI's `^7.5.2`; coordinated tooling remediation needed. [Advisory](https://github.com/advisories/GHSA-7c32-79xj-j3jp). |
| `image-size` 1.2.1 / high | 2.0.3 | **Outside** Metro's `^1.0.2`; coordinated tooling remediation needed. [Advisory](https://github.com/advisories/GHSA-w3rx-r6r6-pgpr). |
| `postcss` 8.4.49 / high | 8.5.23 | **Outside** Expo Metro config's `~8.4.32`. [High path-traversal advisory](https://github.com/advisories/GHSA-r28c-9q8g-f849); [later fix](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp). |

## Next maintenance batch and limits

1. Re-run the live audit against the exact lockfile before remediation; advisory data changes. Preserve its JSON output with the maintenance work.
2. Update range-compatible leaves in an isolated maintenance branch, then run type, lint, build, PWA, browser, auth/API and appropriate native checks. **Range-compatible is not evidence of tested compatibility.**
3. Address pinned navigation/Firebase and Expo/Metro dependencies together with their supported parent versions. A compatible leaf refresh cannot clear all findings. The current audit proposes major parent changes and, for some findings, an **Expo downgrade to 52.0.49**; do not treat `npm audit fix --force` as an approved migration plan.
4. Trace emitted browser/native/API artifacts and relevant input handling before making stronger exposure claims. Absence of an obvious call site is not proof of non-exploitability.

Inspection covered `package.json`, the lockfile, app/router imports, Firebase browser/Node exports, `src/server/firebaseAdmin.ts`, Firebase Admin's multipart handling, OIDC/CLI dependency imports and CI configuration. No complete deployed-artifact reachability or exploitability assessment was performed. `npm run validate:audit` runs **application-wiring regression checks**, not this npm security audit. Passing the learning/PWA checks does not clear these findings.
