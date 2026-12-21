# Mana Guard — Judging Pack

> This pack distinguishes repository-level checks from checks that require a configured deployment. It does not claim that a live service, Cloud Run revision, or external security integration has been independently verified.

## Source and change history

- Repository: [zahrakhorram2314-del/spera-ai](https://github.com/zahrakhorram2314-del/spera-ai)
- Target branch: `main`
- Baseline inspected: [`c43323308e6db740e66db03baf30274b04d225db`](https://github.com/zahrakhorram2314-del/spera-ai/commit/c43323308e6db740e66db03baf30274b04d225db)
- Security/build work in this change set: see the linked [server security module](../server/security.ts), [server entry point](../server.ts), [Stage 1 regression tests](../tests/stage1.test.ts), [security tests](../tests/security.test.ts), and [deployment evidence checklist](./deployment-readiness-evidence.md).
- The repository API did not provide a successful local runtime execution or verified deployment revision during this preparation. Record the final `main` commit SHA after the last documentation commit before judging.

## Build and run parity

The intended production lifecycle is:

```bash
bun install --frozen-lockfile
bun run lint
bun run test
bun run build
NODE_ENV=production bun run start
```

The production build creates both:
- `dist/` frontend assets via Vite
- `dist/server.mjs` server bundle via esbuild

The start script runs `node dist/server.mjs`; it must not run the TypeScript source entrypoint directly. In a clean checkout, confirm that both outputs exist before starting:

```bash
test -s dist/index.html
test -s dist/server.mjs
```

If the deployed runtime uses npm rather than Bun, use the repository's selected lockfile policy consistently. The committed lockfile is `bun.lock`; do not silently generate or commit a second lockfile without choosing a package-manager policy.

## Test and build result record

| Check | Command | Status |
|---|---|---|
| TypeScript check | `bun run lint` | **Not executed in this GitHub-only session** |
| Unit tests | `bun run test` | **Not executed in this GitHub-only session** |
| Production build | `bun run build` | **Not executed in this GitHub-only session** |
| CI workflow | GitHub Actions on final SHA | **No run was returned for the inspected push SHA** |
| Live smoke tests | Checklist below | **Pending owner execution** |

Do not convert a missing execution into a pass. Attach exact logs or workflow run URLs and the exact commit SHA when the checks are run.

## Security controls present in source

- Strict Zod schemas reject unknown fields and bound analysis, history, attachment, transcription, and WebSocket message sizes.
- JSON body parsing has a bounded payload limit and generic malformed/oversized-body responses.
- Browser CORS and WebSocket upgrade origins use exact configured origins; production is closed to browser origins when no allowlist is configured.
- Process-local fixed-window rate limits protect analysis, transcription, and live connection attempts.
- WebSocket frames have a 32 KiB server maximum, typed payload validation, a per-connection message-rate guard, and a process-local active-connection cap.
- Upstream unexpected errors are returned with generic user-facing messages; sensitive prompt text is not included in validation errors.
- Prompt-injection text is already explicitly designated untrusted data in the system instruction; regression tests assert that contract.
- Stage 1 extortion detection regression cases and short card copy compatibility tests remain in the suite.

## Live smoke-test checklist

Run only against a deployment you own or are authorized to test.

1. Confirm the Cloud Run revision's deployed source/image SHA matches the intended final `main` commit.
2. Confirm `APP_URL` and `ALLOWED_ORIGINS` contain the exact deployed browser origin(s), with no wildcard or substring matching.
3. Open the app and confirm normal analysis succeeds from an allowed origin.
4. Confirm an unapproved browser Origin receives HTTP 403; missing Origin is rejected for WebSocket upgrades.
5. Submit an oversized JSON body and malformed JSON; confirm HTTP 413 / 400 with no stack trace or secret details.
6. Submit invalid fields, unknown fields, invalid URL schemes, and unsupported attachment MIME types; confirm generic HTTP 400 responses.
7. Exercise the configured rate limits and confirm HTTP 429 with a `Retry-After` header.
8. Start a live voice session from the allowed app origin; confirm ready, audio input/output, transcript flow, and clean close.
9. Confirm a disallowed Origin cannot upgrade the WebSocket and excessive frame size/rate closes safely.
10. Verify the Stage 1 Persian extortion positive examples route to CRITICAL, while educational/quoted negative examples do not.
11. Confirm a legacy history record without the additive Stage 1 fields still renders without migration or data loss.
12. Confirm the concise Stage 1 card and plain-copy output remain concise and preserve the risk label.

## Limitations & Honest Verification Status

- **No live Cloud Run verification:** Cloud Run service, active revision, runtime identity, deployed image digest, and IAM configuration were not accessible from this repository-only review.
- **No server-side Firebase ID-token authentication:** Existing anonymous analysis and live voice compatibility remains. Origin checks reduce cross-origin browser access but are not authentication and do not stop direct non-browser clients.
- **Process-local rate limiting only:** Counters and live connection limits are per process, reset on restart, and do not coordinate across Cloud Run instances. Production multi-instance protection requires a shared atomic store or equivalent platform-level controls.
- **No one-time WebSocket ticket:** The current live flow does not establish a signed-in user session or consume a single-use ticket. Do not describe it as authenticated.
- **Origin configuration required:** Production browser API and WebSocket calls fail closed unless the exact deployment origin is configured in `APP_URL` and/or `ALLOWED_ORIGINS`.
- **Payload validation is not file-content scanning:** MIME allowlists and Base64 checks do not prove a file's actual signature or safety.
- **Build, lint, and test results remain unverified here:** This session updated repository files through GitHub but did not execute Bun/npm commands in a checked-out runtime. Run the commands above and record their exit codes and logs.
- **No production approval implied:** Complete [deployment-readiness-evidence.md](./deployment-readiness-evidence.md) with non-sensitive owner-verified facts before claiming production readiness.

## Compatibility invariants

This work is intended to preserve:
- Existing Stage 1 active-extortion routing and Persian/English regression cases.
- Concise Stage 1 card rendering and plain-copy label behavior.
- Legacy Firestore/history records that omit additive Stage 1 fields.
- The existing `RiskLevel` union and its public values; no new risk-level value is introduced.
