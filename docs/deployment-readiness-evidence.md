# Deployment readiness evidence

This file is an owner-completed verification record. Do not paste credentials, API keys, access tokens, private keys, session cookies, or personal data. Record only non-sensitive identifiers, configuration names, and sanitized evidence.

## 1. Cloud Run service

- GCP project ID: `UNVERIFIED`
- Service name: `UNVERIFIED`
- Region: `UNVERIFIED`
- Active revision: `UNVERIFIED`
- Runtime service account email: `UNVERIFIED`
- Deployed image digest or source revision: `UNVERIFIED`
- Evidence checked by owner and date: `UNVERIFIED`

## 2. Firebase project alignment

- Frontend Firebase project ID (`projectId`): `UNVERIFIED`
- Server-side Firebase project ID (if used): `NOT CONFIGURED / UNVERIFIED`
- Frontend and server project IDs match: `UNVERIFIED`
- Firebase Authentication providers enabled: `UNVERIFIED`
- Evidence checked by owner and date: `UNVERIFIED`

## 3. Runtime identity and token verification

- Cloud Run attached service identity verified: `UNVERIFIED`
- Application Default Credentials available to runtime: `UNVERIFIED`
- Firebase Admin SDK configured: `NOT IMPLEMENTED`
- ID-token verification and revocation checks: `NOT IMPLEMENTED`
- Required IAM permissions confirmed: `UNVERIFIED`
- Evidence checked by owner and date: `UNVERIFIED`

## 4. Browser origins

- Production `APP_URL` exact origin: `UNVERIFIED`
- Production `ALLOWED_ORIGINS` exact comma-separated origins: `UNVERIFIED`
- Local development origins: `http://localhost:3000, http://127.0.0.1:3000`
- No wildcard origins: `REQUIRED`
- Evidence checked by owner and date: `UNVERIFIED`

## 5. Shared security state

The current API rate limiter and live-connection counters are process-local. They do not coordinate across Cloud Run instances and reset when an instance restarts.

- Shared atomic store available (Redis/Memorystore or equivalent): `UNVERIFIED`
- Shared rate-limit counters configured: `NOT IMPLEMENTED`
- Shared one-time WebSocket ticket store configured: `NOT IMPLEMENTED`
- Evidence checked by owner and date: `UNVERIFIED`

## 6. Authentication policy decision

- Current compatibility mode: anonymous browser requests remain possible; Origin allowlisting is not authentication.
- Owner decision for production: `UNDECIDED`
- If authentication is required, anonymous analysis and live voice must be intentionally migrated before enforcement.
- Evidence checked by owner and date: `UNVERIFIED`

## Go / No-Go

**Current status: NO-GO for claiming production-grade authenticated or multi-instance security.**

Local code now includes strict schemas, payload limits, exact browser-origin checks, process-local rate limiting, and WebSocket frame guards. Before a production security claim, the owner must verify Cloud Run/Firebase identity, configure exact origins, choose the authentication policy, and deploy a shared atomic store for rate limits and connection/ticket coordination.
