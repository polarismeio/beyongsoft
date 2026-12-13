# Q2 - API authentication for a banking app

## First, the three options aren't the same kind of thing

- **API key**: a long-lived shared secret that identifies an *application* (or a developer account). It doesn't say anything about which user is acting.
- **OAuth 2.0**: a *framework / protocol* for getting tokens. It defines how a user logs in and grants access (authorization code + PKCE), how tokens are refreshed and revoked, and how scopes limit what a token can do. OpenID Connect adds user identity on top.
- **JWT**: a *token format*, a signed JSON document (header.payload.signature) that a server can verify without a database lookup. OAuth access tokens are often JWTs, but they don't have to be.

So the real question is "which flow, and what kind of tokens?". For a bank the answer is mostly OAuth 2.0 / OIDC, with short-lived (often JWT) access tokens, and API keys only for a narrow machine-to-machine case.

## Comparison

| | API keys | OAuth 2.0 (+ OIDC) | JWT (as the token) |
|---|---|---|---|
| Identifies | The calling app | User + app + granted scopes | Whatever claims it carries |
| Lifetime | Long (months), until manually rotated | Access token minutes, refresh token days, revocable | Fixed `exp`, can't be "un-issued" |
| Revocation | Delete the key, all clients break | Built in (revoke refresh token / session) | Hard. Needs short expiry or a denylist |
| Granular permissions | Usually all-or-nothing | Scopes (`accounts:read`, `payments:write`) and consent | Claims, if the issuer puts them there |
| Safe in a browser / mobile app? | **No**. Anything shipped in the client can be extracted | Yes, with Authorization Code + PKCE | Depends on storage (see below) |
| Validation cost | DB / cache lookup per request | Depends on token type | Local signature check, fast and stateless |
| Leak impact | High: full access until someone notices | Limited by short expiry and scopes | Valid until `exp` |
| Good for | Server-to-server, partner identification, public data | User-facing apps, third-party access (open banking) | Carrying identity between services cheaply |

## What I'd build

### 1. Users log in through OAuth 2.0 / OIDC with Authorization Code + PKCE

- A dedicated authorization server (Keycloak, Auth0, Cognito, or in-house) handles login, MFA and consent. The app itself never handles passwords beyond showing the login page.
- PKCE because mobile apps and SPAs can't keep a client secret.
- No implicit flow and no password grant. Both are deprecated for good reasons.
- MFA at login (passkeys/WebAuthn first, TOTP or push as a fallback, SMS only as a last resort).

### 2. Tokens

- **Access token**: short-lived (5–10 min). A JWT signed with an asymmetric key (ES256/RS256), verified by the API gateway with the public keys from the JWKS endpoint. Contains `sub`, `aud`, `scope`, `exp`, `acr` (how strongly the user authenticated). No personal data in it, since a JWT is only signed and anyone can read its payload.
- **Refresh token**: opaque (a random string stored server-side), rotated on every use. If an old refresh token is used again, the whole session is revoked, because that means a copy was stolen.
- Validate everything on every request: signature, `alg` from an allowlist (never `none`), `iss`, `aud`, `exp`, `nbf`.
- Opaque access tokens with introspection are also fine and make instant revocation easier. The trade-off is one extra lookup per request. A common middle ground: short JWT access tokens + a small denylist for "log out everywhere".

### 3. Where tokens live on the client (the frontend part)

- **Web**: use a **Backend-for-Frontend**. The BFF does the OAuth flow and keeps the tokens server-side, and the browser only gets an `HttpOnly; Secure; SameSite=Strict` session cookie. Tokens never touch `localStorage` or JS memory, so an XSS bug can't steal them. Add CSRF protection on state-changing requests and a strict Content-Security-Policy.
- **Mobile**: tokens in the iOS Keychain / Android Keystore. Optionally unlock the refresh token with biometrics. Certificate pinning makes sense for a bank.

### 4. Step-up for risky actions

Logging in is not enough to move money:

- Transfers, adding a new payee, changing phone/email require a fresh strong authentication (`acr`/`auth_time` checked by the API, or a separate short-lived token with a `payments:write` scope).
- For payments, use transaction signing: the user approves "Send $500 to J. Smith" on their device, and the signature covers the amount and payee. A stolen session then can't quietly change the target (this is what PSD2 calls dynamic linking).

### 5. Sender-constrained tokens

A plain bearer token works for whoever holds it. For a bank I'd bind tokens to the client:

- **DPoP** (the client proves it holds a private key on each request), or
- **mTLS-bound tokens** for server-to-server and open-banking partners.

This is what the FAPI 2.0 security profile asks for, and most open-banking regulators reference it.

### 6. Where API keys still fit

- Identifying a partner/fintech *application* for rate limiting and analytics, always **together with** OAuth client credentials (+ mTLS) for real access.
- Internal service-to-service calls only if there's nothing better. Workload identity (mTLS / service accounts) is preferred.
- Never as the only credential for customer data, and never inside the mobile app or web bundle.

### 7. Operations

- TLS 1.2+ everywhere, HSTS.
- Rotate signing keys (JWKS with `kid`), keep old keys long enough for in-flight tokens to expire.
- Rate limiting and lockout on login, device fingerprinting / risk scoring for unusual logins.
- Audit log of every authentication event and sensitive action (who, when, device, IP), kept immutable.
- Session list in the app ("you're logged in on 3 devices") with remote logout.

## Short version

OAuth 2.0 / OIDC (Authorization Code + PKCE) for every user-facing client, MFA plus step-up for money movement, short-lived JWT access tokens bound to the client with DPoP/mTLS, rotating refresh tokens kept out of JavaScript (BFF + HttpOnly cookie on web, Keychain/Keystore on mobile). API keys only to identify partner apps, on top of proper OAuth credentials.
