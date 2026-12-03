# Thapi API — integration guide

Companion to [`openapi.yaml`](./openapi.yaml). That file is the contract; this one explains
the parts that have bitten an integrator, and records what changed on 2026-08-03 after the
first client sweep.

Every shape below was captured from live responses, not read off the types.

---

## 1. The token bug is fixed

**Symptom:** every authenticated call returned `401 TOKEN_INVALID`, for a genuine token and
for the literal string `not-a-jwt` alike, while `POST /auth/refresh` worked perfectly.

**Cause:** `JWT_PUBLIC_KEY_B64` in the server's `.env` was corrupt. Two characters inside
the base64 body were wrong — the final line read `zweDAQAB` where it should have read
`zwIDAQAB`. Everything else in the key matched.

That single typo explains the whole symptom set. The corrupted value still decoded to text
containing `-----BEGIN PUBLIC KEY-----`, which was all the config validation checked, so the
process booted. Signing was unaffected because it uses the *private* half, which was intact —
hence well-formed tokens with the right `kid`, `iss`, `aud` and expiry. Verification then
called `jwt.verify` with a key OpenSSL could not load, which throws before any claim is
examined. That is why a real token and garbage produced the identical error: neither ever got
as far as being parsed. And `/auth/refresh` was untouched because an opaque refresh token is
matched against a hashed database row and never goes near the keypair.

So the diagnosis in the report was right: the public key was not loaded in the verifier. The
issuer and audience were fine.

**Fixed, and made loud.** Three changes:

- The key in `.env` is corrected. Sign-and-verify round-trips confirmed.
- `config/env.ts` now hands both keys to OpenSSL at boot and refuses to start if either
  fails to parse, or if the public key is not the private key's actual pair. A
  misconfiguration is now a failed boot with a named key, not a server that 401s everything.
- `npm run keys:generate` emits both halves and a `kid` together, so nobody transcribes a
  key by hand again; `npm run keys:check` verifies a deployed `.env` without starting up.

Four regression tests cover it, including the exact corruption pattern and a valid-but-
unrelated public key. Worth knowing why the existing suite missed this: the test harness
generates its own keypair, so it is correct by construction, and the broken value only ever
existed in a hand-edited file no test read.

**No client change needed.** Nothing about how the app sends the header was wrong.

---

## 2. `requiresDeviceVerification`

Now documented in `openapi.yaml` under the `AuthSession` schema. In short:

**It is advisory and gates nothing.** The session returned alongside it is fully valid. No
endpoint refuses a request because the flag was true, and there is deliberately no endpoint
to clear it — there is nothing to clear, because nothing is blocked.

| Situation | Value |
|---|---|
| `POST /auth/register` | always `true` — a first device is by definition new |
| `POST /auth/login`, unrecognised `X-Device-Fingerprint` | `true` |
| `POST /auth/login`, known fingerprint | `false` |
| `POST /auth/login`, no fingerprint header sent | `false` — nothing to recognise |
| `POST /auth/refresh` | always `false` — carries no device signal |

Recognition is driven by the `X-Device-Fingerprint` header (also now documented, along with
`X-Device-Name` and `X-Device-Platform`). Send a stable per-installation value; it is stored
hashed. Do not derive it from the user agent — it would change on every OS update, mark every
login as new, and train people to ignore the warning.

Warning the user on register, as the client now does, is a reasonable treatment. The `TODO`
can come out: this is the intended behaviour, not a missing endpoint.

---

## 3. Password minimum: the server moved to 12

The client was right and the spec was right; the server was the odd one out at 8. It is now
**12** on `POST /auth/register` and `POST /auth/password`. Keep `utils/validate.ts` at 12 —
the two now agree, and no change is needed on the client.

Maximum is 256, not 128 as the spec previously claimed.

Note that length is only the cheap check. Strength is scored with zxcvbn against the user's
own name, email and phone, so a 12-character password can still be rejected with a
`400 VALIDATION_ERROR` on `body.password`. That message is written for end users — surface it
directly rather than replacing it with a generic string.

---

## 4. Corrections to the shapes behind the token gate

The instinct that "login had a renamed field, so expect more drift" was correct. The spec had
drifted from the implementation in several places. `openapi.yaml` has been corrected against
the running server and now matches it exactly — path coverage is verified programmatically
against the Express router, so there are no phantom endpoints left and nothing mounted is
undocumented.

The corrections that change client code:

### Money appears in two shapes

The old spec said amounts are *always* `{ amount, currency }` objects. That is true for
**wallet balances only**. Transactions, quotes and cards carry **bare integers** with the
currency in a sibling field:

```jsonc
// GET /me/wallets — object form
{ "balance": { "amount": 0, "currency": "NGN" } }

// POST /withdrawals/quotes — bare integers, currency once
{ "reference": "YWcB-Z76…", "amount": 500000, "currency": "NGN",
  "fees": [], "feeTotal": 0, "totalDebit": 500000, "netAmount": 500000,
  "expiresAt": "2026-08-03T12:50:23.884Z", "expiresInSeconds": 119 }
```

Everything is minor units either way — kobo for NGN, cents for USD.

### Quotes are identified by `reference`, not `quoteId`

There is no `quoteId` field anywhere. `POST /bills/quotes` and `POST /withdrawals/quotes`
return a `reference` string, and you send it back as **`quoteReference`**. Quote responses
are `201`, not `200`.

### Renamed and corrected request fields

| Endpoint | Spec said | Actually |
|---|---|---|
| `POST /auth/login` | `email` | `identifier` — email **or** phone |
| `POST /auth/pin` | `currentPin` | `password` — the step-up is the account password |
| `POST /bills/verify` | `customerIdentifier`, `variationCode` | `beneficiary`, `variant` |
| `POST /bills/quotes` | `serviceId` + `customerIdentifier` | `txType` + `beneficiary`, plus exactly one of `variationId` or `amount` |
| `POST /bills/pay` | `quoteId` | `quoteReference` |
| `POST /withdrawals` | `amount`, `accountName`, `narration` | `quoteReference`, `pin`, `bankCode`, `accountNumber` — quote first, no amount here |

**Unknown keys are rejected, not ignored.** Sending a field this API does not define is a
`400 VALIDATION_ERROR` naming the offending key. So these renames fail loudly rather than
silently — which is the behaviour you want, but it means a stale field name breaks the call.

### Status codes that were wrong

| Endpoint | Spec said | Actually |
|---|---|---|
| `POST /auth/logout` | `200` | **`204`**, no body at all |
| `POST /bills/quotes`, `/withdrawals/quotes` | `200` | `201` |
| `POST /bills/pay`, `POST /withdrawals` | `200` | `201` |
| `GET /deposits/account`, none issued | `404` | **`200` with `data: null`** |
| `POST /bills/verify`, unknown meter | `422` | **`200` with `data.valid: false`** |

The last two matter most: both are successful requests whose answer happens to be negative.
Branch on the payload, not the status.

### Response bodies that are nested

`POST /bills/pay` returns `{ transaction, token }`, not a bare transaction — `token` is the
prepaid electricity token when the biller returned one, and for a prepaid meter that token
*is* the thing the customer bought. `POST /withdrawals` returns `{ transaction, accountName }`.
`POST /cards/{cardId}/terminate` returns `{ card, refundedNgn }`.

### KYC document type spellings

`DRIVERS_LICENCE` is the British spelling, and a passport is `INTERNATIONAL_PASSPORT`, not
`PASSPORT`. The old spec had both wrong. Full set: `NIN_SLIP`, `DRIVERS_LICENCE`,
`VOTERS_CARD`, `INTERNATIONAL_PASSPORT`, `UTILITY_BILL`, `SELFIE`.

### `GET /bills/services` does not exist

The old spec listed it. The router has never mounted it. Service ids reach the app through
the admin catalogue.

### Idempotency-Key is required, not optional

The spec had `required: false`. On `POST /bills/pay`, `POST /withdrawals`, `POST /cards`,
`POST /cards/{id}/fund` and `POST /cards/{id}/terminate` it is **mandatory** — omitting it is
a `400 IDEMPOTENCY_KEY_REQUIRED` before anything moves. It need not be a UUID: 16–255
characters of letters, digits, hyphens or underscores. Two failure modes to handle:
`409 IDEMPOTENCY_KEY_REUSED` (same key, different body) and
`409 IDEMPOTENT_REQUEST_IN_PROGRESS` (first request still running — retry the same key).

---

## 5. Verified response shapes

Captured from a live server. Envelope, `meta.requestId` and error shape are exactly as the
client already built for.

<details>
<summary><strong>Profile</strong> — <code>GET /auth/me</code>, <code>GET /me/profile</code>, and <code>data.user</code> on every auth response</summary>

```json
{
  "id": "6a708e1491eb2c1384bf93ae",
  "email": "shapes@example.com",
  "phone": "+2348012345678",
  "firstName": "Ada",
  "lastName": "Lovelace",
  "status": "PENDING_VERIFICATION",
  "kycTier": "TIER_0",
  "emailVerified": false,
  "phoneVerified": false,
  "hasPin": false,
  "twoFactorEnabled": false,
  "createdAt": "2026-08-03T12:48:20.164Z"
}
```

Phone is normalised to E.164 on the way in, whatever form was submitted.
</details>

<details>
<summary><strong>Wallets</strong> — <code>GET /me/wallets</code>, <code>GET /me/wallets/{currency}</code></summary>

```json
{
  "wallets": [{
    "id": "6a708e1491eb2c1384bf93b2",
    "currency": "NGN",
    "balance":          { "amount": 0, "currency": "NGN" },
    "heldBalance":      { "amount": 0, "currency": "NGN" },
    "lockedBalance":    { "amount": 0, "currency": "NGN" },
    "availableBalance": { "amount": 0, "currency": "NGN" },
    "status": "ACTIVE"
  }]
}
```

The single-wallet endpoint returns the object directly, not wrapped in `wallets`.

**Show `availableBalance`, and never recompute it.** As of the 2026-08 revision it is
`balance - heldBalance - lockedBalance`; the old `balance - heldBalance` formula
over-reports what can be spent. `heldBalance` is money reserved against transactions in
flight. `lockedBalance` is money credited above the tier's balance ceiling — still the
customer's, still on their statement, not spendable until the next verification level
releases it automatically. Surface it on the wallet screen with a line of explanation and a
route to the next step. Status is one of `ACTIVE`, `PND`, `FROZEN`, `CLOSED`.
</details>

<details>
<summary><strong>Transactions</strong> — <code>GET /me/transactions</code>, <code>GET /me/transactions/{id}</code></summary>

```json
{ "transactions": [], "nextCursor": null }
```

Each entry: `id`, `reference`, `type`, `status`, `currency`, `amount`, `fees[]` (each
`{ code, label, amount }`), `feeTotal`, `totalDebit`, `netAmount`, `beneficiary`,
`beneficiaryName`, `failureReason`, `createdAt`, `completedAt`. All five amounts are bare
integers; `currency` applies to all of them.

Cursor pagination — pass `nextCursor` back as `cursor`. Null means the end.

**`PENDING_PROVIDER` is not a failure.** It is being requeried on a schedule. Show it as
pending; do not tell the customer it failed and do not re-submit the payment.

Another customer's transaction id returns `404`, never `403` — a `403` would confirm the id
is real.
</details>

<details>
<summary><strong>Limits and tiers</strong> — <code>GET /me/limits</code>, <code>GET /limits/tiers</code></summary>

Two rules govern everything below, and both changed in the 2026-08 revision.

**Movement ceilings meter withdrawals only.** Per-transaction, daily and monthly govern
money leaving to a nominated bank account. Airtime, data, cable, electricity and card
funding are not metered at all — a customer who has funded their wallet can spend that
balance freely. Label these as *withdrawal* limits, or customers read them as a cap on
their bills.

**Deposits are never refused for being too large.** A top-up that would push the wallet past
its balance ceiling is credited in full; the part above the ceiling becomes *locked* and is
released automatically when the customer reaches a tier whose ceiling covers it. If the new
ceiling still does not cover the whole balance, only what fits is released and the rest keeps
waiting — the customer is never worse off.

`GET /me/limits?currency=NGN` — bearer. Everything the limits screen needs in one call:

```json
{
  "tier": "TIER_0",
  "dailySpent": 0,
  "monthlySpent": 0,
  "dailyRemaining": 2000000,
  "monthlyRemaining": 5000000,
  "balance": 8000000,
  "lockedBalance": 3000000,
  "spendableBalance": 5000000,
  "balanceRemaining": 0,
  "appliesTo": ["WITHDRAWAL"],
  "limits": {
    "maxPerTransaction": 500000,
    "maxDaily": 2000000,
    "maxMonthly": 5000000,
    "maxBalance": 5000000,
    "overridden": false
  },
  "tiers": [],
  "nextTier": {}
}
```

`GET /limits/tiers` — **no token required**, deliberately: it carries no account data, so
onboarding and marketing screens can show the ladder before signup. Returns
`{ currency, tiers[], movementLimitsApplyTo, balanceCeilingNote }`, each tier with its name,
requirements, upgrade endpoint and all four ceilings.

**A `null` ceiling is UNLIMITED** — not unknown, not zero. Rendering it as zero tells a top-tier
customer they have nothing left. Windows roll over at midnight **Africa/Lagos**, not UTC.

**Do not hardcode the figures.** They are admin-editable at runtime and change without a
release. The client reads them through `lib/api/limits.ts`, which also normalises the two
shapes each field can arrive in.

Current defaults, for orientation only — first three columns are withdrawals:

| Tier | Per txn | Per day | Per month | Max balance |
| --- | --- | --- | --- | --- |
| Starter (T0) | ₦5,000 | ₦20,000 | ₦50,000 | ₦50,000 |
| Verified (T1) | ₦50,000 | ₦200,000 | ₦1,000,000 | ₦500,000 |
| Full (T2) | ₦500,000 | ₦2,000,000 | ₦10,000,000 | ₦5,000,000 |
| Premium (T3) | unlimited | unlimited | unlimited | unlimited |
</details>

<details>
<summary><strong>Hosted top-up</strong> — <code>POST /deposits/topup</code>, <code>POST /deposits/topup/confirm</code></summary>

`POST /deposits/topup` takes `{ "amount": 80000 }` in minor units plus a mandatory
`Idempotency-Key`, and returns `201` with `{ checkoutUrl, reference, restriction }`.

**Put no maximum on the amount field.** A large top-up is not refused — it is credited and
partly locked — so a client-side cap would block amounts the server accepts, and
`LIMIT_EXCEEDED` is not reachable on this path at all.

`restriction` is `null` whenever the whole amount fits under the tier's balance ceiling,
which is the ordinary case. When it is not null it carries
`{ lockedAmount, spendableAmount, ceiling, message }`, and the customer **must** see a
confirmation step with those figures *before* being handed to checkout. They are about to
part with money; telling them afterwards is the complaint this replaced. `message` is
written for the customer and is safe to display verbatim.

`POST /deposits/topup/confirm` takes `{ "reference": "TOPUP-..." }` — no idempotency key,
safe to call repeatedly — and returns `{ credited, reference, locked }`. `locked` is how
much of that credit landed locked, and `0` is the normal case. **`credited: false` means
"not confirmed yet", not "failed"** — keep polling.

Worked example. A Starter customer with an empty wallet tops up ₦800 against a ₦500 ceiling:

1. `topup` returns `restriction`: will lock 30000, spendable 50000.
2. Payment lands: balance 80000, locked 30000, available 50000.
3. They buy airtime and pay bills out of the ₦500 with no daily limit in the way; a
   withdrawal above ₦500 is refused, below it goes through.
4. They verify BVN: the ceiling rises and the lock is released in the same operation —
   balance 80000, locked 0, available 80000.

</details>

<details>
<summary><strong>BVN and the account number</strong> — <code>POST /me/kyc/bvn</code></summary>

Synchronous, not queued. The BVN goes straight to Flutterwave, which checks it against
NIBSS and allocates the permanent virtual account in the same request — one call, one
answer, typically a couple of seconds. There is no reviewer and no `PENDING_REVIEW` state
for Tier 1.

```json
{
  "kycTier": "TIER_1",
  "kycStatus": "APPROVED",
  "virtualAccount": {
    "accountNumber": "9519802749",
    "bankName": "Flutterwave MFB",
    "accountName": "Ada Lovelace",
    "status": "ACTIVE"
  }
}
```

`virtualAccount.status` can still be `PENDING` (with `accountNumber`/`bankName` null) for a
few seconds after the BVN is accepted — the customer **is** Tier 1 at that point. Poll
`GET /deposits/account` for the number; never resubmit the BVN to chase it.

`422 BVN_VERIFICATION_FAILED` — NIBSS refused it (wrong number, or the name/date of birth
does not match); do not auto-retry the same value. `409 CONFLICT` — that BVN is already
linked to another account. `502 PROVIDER_ERROR` / `PROVIDER_TIMEOUT` /
`PROVIDER_CIRCUIT_OPEN` — Flutterwave trouble, says nothing about the BVN itself, safe to
retry. Five attempts an hour. The BVN itself is never returned by any endpoint, in any
form — do not build a screen that echoes it back, even masked.
</details>

<details>
<summary><strong>KYC</strong> — <code>GET /me/kyc</code></summary>

```json
{ "tier": "TIER_0", "submissions": [] }
```

Each submission: `targetTier`, `status` (`NOT_STARTED` / `PENDING_REVIEW` / `APPROVED` /
`REJECTED`), `submittedAt`, `rejectionReason`.

**Gate features on `tier` alone.** A `PENDING_REVIEW` submission for a higher `targetTier`
does not confer it.

A Tier 1 submission is only ever `APPROVED` or `REJECTED` — BVN verification is synchronous
(see above), so it never sits in `PENDING_REVIEW`. Tier 2 is the one that still queues for a
human, because someone has to look at the selfie: `POST /me/kyc/tier2` still returns `202`
with `{ "status": "PENDING_REVIEW" }`.
</details>

<details>
<summary><strong>Cards</strong></summary>

**Not gated on KYC tier.** A virtual card has never required, and does not require, Tier 1,
Tier 2 or any other tier — a Tier 0 customer can hold one. There is no
`403 KYC_TIER_INSUFFICIENT` on any card route. What a card *does* require is Bitnob's own
cardholder intake (name, email, phone are already on file; date of birth, a structured
address and an ID number are collected separately), which is a different axis entirely from
`kycTier` — the tier sets limits only. See the client integration guide for the full
explanation and the screen flow this implies.

`GET /cards/eligibility` → `{ eligible, missing[], idType, unsupportedIdType, idSource,
updatedAt }`. Cheap, side-effect free, call it before rendering the card screen. `missing[]`
arrives in collection order — `firstName`, `lastName`, `email`, `phone`, `dateOfBirth`,
`address`, `city`, `state`, `postalCode`, `country`, `idType`, `idNumber` — so a form can be
rendered straight off it. `idSource: "KYC_NIN"` means an approved Tier 2 submission already
satisfies Bitnob — do not ask again.

Two ways to be ineligible that did not exist before:

- **Nobody has an address on file.** `city`, `state`, `postalCode` and `country` are new, so
  every customer who completed the old form comes back `eligible: false` until they supply
  them. Prompt for it on the card screen; do not let it surface as a failure at issuance.
- **`unsupportedIdType: true`.** Bitnob screens against a NIN, an international passport or a
  driver's licence, and nothing else. A BVN or voter's card saved earlier comes back with
  `idType` in `missing[]` and this flag set. Name the document in the copy — the customer
  filled this form once already, and an empty picker tells them nothing.

`PUT /cards/cardholder` collects whatever is missing: `dateOfBirth`, `address` (the street
line alone, 1–500 chars — it used to carry the whole address as free text), `city` (1–100),
`state` (1–100), `postalCode` (3–16), `country` (ISO-3166 alpha-2: `NG`, never `Nigeria`),
`idType`, `idNumber`. Every field optional, send only what was just collected, but no card
can be issued until all of them are on file; `idType`/`idNumber` must travel together or it's
`400 VALIDATION_ERROR` with `context.field` naming the absent half. Returns the same shape as
`eligibility`, already updated. 10 attempts an hour.

`GET /cards` → `{ "cards": [] }`. Each: `id`, `lastFour`, `brand`, `currency`, `status`
(`PENDING`/`ACTIVE`/`FROZEN`/`TERMINATED`), `balance` (US cents), `createdAt`.

`lastFour` is `"0000"` and `brand` is `"UNKNOWN"` while Bitnob is still cutting the card —
both mean "not known yet", not an ending and not a network. Render neutral placeholders
rather than `•••• 0000` (which reads as a real card number) or the literal word UNKNOWN, and
re-fetch this endpoint for the real values once the background sync has them.

**Provider rules the app has to head off.** These are Bitnob's, enforced beyond our reach,
and each one is met at the end of a flow the customer has already invested in — so the
screens pre-empt all three rather than letting them surface as failures:

| Rule | How it comes back |
| --- | --- |
| Minimum $2 (200 cents) to fund or open a card | `400 VALIDATION_ERROR`, at validation, before any price, reservation or hold |
| ~30s between freeze and unfreeze | `422 PROVIDER_DECLINED` |
| No closing a card within 24h of issuance | `422 PROVIDER_DECLINED` |

`POST /cards/quotes` is exempt from the minimum — a quote is only a price. The mirrored
values live in `constants/cards.ts`.

`GET /cards/{id}/details` returns `{ pan, cvv, expiryMonth, expiryYear, cardHolderName }`
**once**, fetched live from the provider. Never stored here and never logged. Display and
discard — do not cache it, do not put it in local storage or an analytics event. Ten reveals
per hour per user.

`POST /cards/quotes` returns the naira cost itemised: `usdAmount`, `ngnBaseCost`, `ngnSpread`,
`ngnFundingFee`, `ngnCreationFee`, `ngnFee`, `ngnTotal`, `effectiveRate`, plus `fxRateId` and
`feeLines[]`. Show `ngnTotal`; `effectiveRate` is display-only, never for arithmetic. A quote
with no live FX rate is `503 SERVICE_UNAVAILABLE`.

`POST /cards` issues and funds in one call. `422 CARD_CUSTOMER_NOT_REGISTERED` means the
cardholder intake is incomplete — `context.missing[]` is the same list `eligibility` returns,
structured address and all, and it names the accepted documents when the ID is the problem.
`429 LIMIT_EXCEEDED` is the tier's ceiling, with `context.scope`/`limit`/`tier` for the copy —
the one place a tier legitimately appears in card copy, and only as the remedy.
</details>

<details>
<summary><strong>Errors</strong></summary>

```json
{
  "success": false,
  "message": "The request payload is invalid.",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "body.password", "message": "Use at least 12 characters." }],
  "meta": { "requestId": "7a9488d2-6916-426b-80c4-74ad5dfed663" }
}
```

An error body has **no `data` key at all**, rather than a null one. `errors[]` is populated
for validation failures only; it is `[]` otherwise. Branch on `code`, never on `message`.
</details>

---

## 6. Error codes worth mapping

Beyond the five already added (`TOKEN_REUSE_DETECTED`, `TOKEN_INVALID`,
`INVALID_CREDENTIALS`, `UNAUTHENTICATED`, `VALIDATION_ERROR`):

**Auth** — `TOKEN_EXPIRED` (refresh and retry, do not sign out), `SESSION_REVOKED` (logged
out elsewhere, password changed, or account closed — sign in again), `ACCOUNT_LOCKED` (`423`,
carries `retryAfterSeconds`, backs off exponentially), `REAUTH_REQUIRED`, `ACCOUNT_FROZEN`,
`EMAIL_NOT_VERIFIED`.

**PIN** — `PIN_NOT_SET`, `PIN_INVALID`, `PIN_LOCKED` (`423`, five wrong attempts, thirty
minutes).

**Money** — `INSUFFICIENT_BALANCE`, `LIMIT_EXCEEDED` (withdrawals only; unreachable on the
deposit path), `WALLET_DEBIT_BLOCKED`.

A locked-funds refusal and an ordinary shortfall **both** return `INSUFFICIENT_BALANCE`.
The messages differ, but do not string-match them. Read `lockedBalance` instead: if it is
above zero and `lockedBalance + availableBalance` covers the attempted amount, show the
"verify to unlock" prompt rather than "top up". `isLockedShortfall()` in
`lib/api/limits.ts` is that check.

**Quotes** — `QUOTE_EXPIRED`, `QUOTE_ALREADY_USED`, `QUOTE_NOT_FOUND`, `PRICE_CHANGED`.

**KYC** — `KYC_TIER_INSUFFICIENT`, `KYC_PENDING_REVIEW`, `KYC_REQUIRED`.

**Idempotency** — `IDEMPOTENCY_KEY_REQUIRED`, `IDEMPOTENCY_KEY_REUSED`,
`IDEMPOTENT_REQUEST_IN_PROGRESS`.

**Providers** — `PROVIDER_DECLINED`, `PROVIDER_ERROR`, `PROVIDER_TIMEOUT`,
`PROVIDER_CIRCUIT_OPEN`, `SERVICE_IN_MAINTENANCE`, `SERVICE_UNAVAILABLE`.

`PROVIDER_DECLINED` (`422`) and `PROVIDER_ERROR` (`502`) look alike and must not be treated
alike. Branch on the code, never on the message:

| Code | Meaning | What to do |
| --- | --- | --- |
| `PROVIDER_DECLINED` | Understood and refused — a rule was hit | Show `message` verbatim. **Offer no retry**: it cannot succeed |
| `PROVIDER_ERROR` | The provider is broken or said nothing useful | Generic copy. Retry is legitimate |

`message` on a `PROVIDER_DECLINED` is the provider's own wording, trimmed, sentence-cased and
capped server-side, and is safe to show as sent. It is the only thing carrying the reason —
there is no machine-readable sub-code — so `describeError` returns it as the body and marks
it non-retryable, which is what suppresses the retry affordance in `ErrorState`. It reaches
`POST /cards/{id}/fund`, `/freeze`, `/unfreeze` and `/terminate`. Issuance (`POST /cards`)
deliberately keeps returning a generic `PROVIDER_ERROR` instead: that request body is mostly
ours, so a rejection is more likely our bug than something a customer can act on.

**Cards** — `CARD_NOT_ACTIVE`, `CARD_LIMIT_REACHED`, `CARD_CUSTOMER_NOT_REGISTERED` (`422`,
the cardholder intake is incomplete — not a KYC tier issue).

The full list is `src/shared/errors/errorCodes.ts`. Every value there is a published
contract: codes may be added or deprecated, never repurposed.

---

## 7. Rate limits

Every limited response carries `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset`
(Unix seconds). A `429` adds `Retry-After` in seconds — honour it rather than backing off on
your own schedule. Windows are **fixed, not sliding**: the counter resets wholesale at
`RateLimit-Reset`.

| Scope | Limit | Keyed by |
|---|---|---|
| login | 10 / 15 min | IP |
| register | 5 / hour | IP |
| refresh | 60 / hour | IP |
| quotes | 120 / min | user |
| money movement | 30 / min | user |
| card reveal | 10 / hour | user |
| BVN / Tier 2 submit | 5 / hour | user |
| virtual account request | 3 / hour | user |
| global | 300 / min | IP |

---

## 8. Still true, still worth building around

- **Refresh rotation is real.** The single-flight refresh queue is doing necessary work:
  without it, four parallel 401s each presenting the same rotated token would trigger
  `TOKEN_REUSE_DETECTED` and revoke the family. Keep it.
- **Nothing takes a user id.** Every `/me` route scopes to the token, so there is no
  identifier to tamper with.
- **`meta.requestId`** appears in every log line for that request. Quote it in support
  tickets and put it in client-side error reports.

## 9. Forgot password

Three public calls, in order, none of them carrying an `Authorization` header. This is the
only unauthenticated way back into an account — `POST /auth/password` needs the *current*
password and is no help to someone who has forgotten it.

| Step | Endpoint | Body | Returns |
|---|---|---|---|
| 1 | `POST /api/v1/auth/password/forgot` | `identifier` (email **or** phone) | `data: null`, always 200 |
| 2 | `POST /api/v1/auth/password/forgot/verify` | `identifier`, `code` (6 digits) | `{ resetToken, expiresIn }` |
| 3 | `POST /api/v1/auth/password/reset` | `identifier`, `resetToken`, `newPassword` | `data: null` |

What the client has to respect:

- **Step 1 never says whether the account exists.** Same 200, same message, for a real
  account, an unknown identifier and a closed one. Step 2 and 3 return the identical
  `401 OTP_INVALID` for a wrong secret and for an identifier matching nobody. Copy that
  varies between those cases turns the app into the enumeration oracle the API refuses to
  be — `app/(auth)/reset-code.tsx` keeps its "if … belongs to an account" phrasing for
  exactly this reason.
- **The code is always emailed to the account's own address**, even when `identifier` was a
  phone number. The client is never told that address, so it cannot name it on screen.
- **`resetToken` is not the OTP.** 24 digits, single-use, ten minutes, and a bearer
  credential for that window — it is held in memory (`lib/passwordReset.ts`), never in
  route params, never rendered, never logged.
- **A 400 on step 3** carries the zxcvbn strength message on `errors[].field =
  "body.newPassword"` (the client strips the `body.` prefix) and leaves the token unspent,
  so the customer can simply retype.
- **A successful reset revokes every session on the account.** `data` is null because there
  is no live token to hand back; the only route on is sign-in.
- **Rate limits are per IP**, since there is no session to key on: step 1 at 5/hour, steps 2
  and 3 sharing 10/15min.

These three are the only endpoints marked `_public` in `lib/api/client.ts`. That flag strips
any stale `Authorization` header and, more importantly, keeps their 401s out of the refresh
path — without it a mistyped digit would read as a dead session and wipe the keychain.

## 10. Education — WAEC and JAMB (2026-08 revision)

A sixth service kind, `EDUCATION`, on the endpoints that already exist. Nothing was
removed; `token` on `/bills/pay` still works.

| New | Where | Note |
|---|---|---|
| `kind: "EDUCATION"` | `GET /bills/services` | Three services: `waec`, `waec-registration`, `jamb` |
| `supportsQuantity` | `GET /bills/services` | New boolean on **every** service, not just these |
| `txType: "BILL_EDUCATION"` | `POST /bills/quotes` | |
| `quantity` | quote body, quote, transaction | 1–20, batchable services only |
| `variationId` | `POST /bills/verify` | Required for JAMB |
| `deliverable` | transaction | The PINs. Build on this, **not** on `token`. |

### The three products disagree with each other

| code | Verify first? | Batch? | `beneficiary` is |
|---|---|---|---|
| `waec` | no | yes | the phone the PIN is texted to |
| `waec-registration` | no | yes | the phone the PIN is texted to |
| `jamb` | **yes** | no | the JAMB profile ID |

Branch on `requiresBeneficiaryValidation` and `supportsQuantity`, never on `kind` or `code`.
Any rule written per category is wrong for at least one of the three. `app/bills/education.tsx`
reads both flags off the catalogue for exactly this reason.

JAMB's verify needs `variationId` — the board will not resolve a profile without knowing
which PIN is being bought — and it is our ObjectId, not the provider's code. A variation
belonging to another service is a `400 VALIDATION_ERROR`.

### `quantity` and the price

`quote.amount` comes back **already multiplied** by `quantity`. Multiplying it again is how a
three-PIN order gets shown at nine PINs' worth. The convenience fee is flat per purchase
rather than per PIN, so `totalDebit` is still the only figure to put in front of a customer.
A `quantity > 1` against a service whose `supportsQuantity` is false is a `409`, which is why
the stepper is rendered off the flag rather than off the kind.

### `deliverable` — the thing that was actually bought

```ts
interface Deliverable {
  display: string;                                       // provider's wording, safe verbatim
  items: { serial: string | null; pin: string }[];       // one per unit; may be empty
}
```

- `items` non-empty (WAEC) → render **all** of it. A customer who bought three PINs and is
  shown `display` alone has been shown one.
- `items` empty (JAMB) → render `display` verbatim.
- `null` → not delivered yet. A pending state, never an empty PIN box.

Unlike the prepaid meter token, this is persisted on the transaction and returned on every
later read, so transaction history is where a customer finds a PIN again. `PayBillResult.token`
repeats the `display` line only, which makes it the wrong field to build a PIN screen on.

`PENDING_PROVIDER` is the normal outcome, not an error: the requery worker settles it minutes
later and fills the deliverable in. The receipt screen already polls
`GET /me/transactions/{id}` to a terminal status and never re-submits the payment.

### Operational precondition

The backend needs `npm run catalog:sync` to import the boards, and the imported variations
arrive **unpublished and priced at cost** by design — they do not list to customers until
someone sets a price. An empty `GET /bills/services?kind=EDUCATION` therefore means the
catalogue step has not been run, which is what `UnconfiguredBiller` says on that screen.

## Known gaps, deliberate

- Bitnob response field names are not confirmed against a sandbox yet, so card *issuance* is
  the least battle-tested path. Reads and the rest of the card surface are unaffected.
- No delete-account endpoint. The test account `thapi.qa.aug03@example.com` will be removed
  server-side.
