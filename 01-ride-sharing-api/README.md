# Q1 - RESTful API for a ride-sharing service

## Scope

Two kinds of clients use the API:

- **Rider app**: get a fare estimate, request a ride, follow the driver on the map, cancel, pay, rate.
- **Driver app**: go online/offline, send location, accept or decline ride offers, move the trip through its states.

Auth, user signup and admin tools are left out. Every endpoint expects `Authorization: Bearer <access_token>` (Q2 covers how tokens are issued), and the token says whether the caller is a rider or a driver.

## General conventions

| Topic | Decision |
|---|---|
| Base URL | `https://api.example.com/v1`. The version goes in the path so old app builds keep working. |
| Format | JSON, `Content-Type: application/json`. Field names in `snake_case`. |
| IDs | Opaque strings with a prefix (`ride_8f2k...`, `drv_...`) so they are easy to tell apart in logs. |
| Time | ISO 8601 in UTC, e.g. `2026-12-11T09:30:00Z`. |
| Money | Integer minor units plus a currency: `{ "amount": 1250, "currency": "USD" }` = $12.50. No floats for money. |
| Location | `{ "lat": 37.7749, "lng": -122.4194 }` |
| Pagination | Cursor based: `?limit=20&cursor=...`, response has `next_cursor` (null at the end). Offsets get unreliable when new rides keep arriving. |
| Idempotency | `POST` requests that create something or charge money accept an `Idempotency-Key` header. A retry after a network timeout returns the first result instead of booking a second ride. |
| Concurrency | Ride resources return an `ETag`. State changes can send `If-Match` so two devices can't both act on an old state. |
| Rate limits | `429` with a `Retry-After` header. |

## Ride lifecycle

```
requested ──> driver_assigned ──> driver_arrived ──> in_progress ──> completed
    │               │                    │
    └───────────────┴────────────────────┴──> cancelled
    │
    └──> no_driver_found
```

Changing state is done with explicit action endpoints (`/accept`, `/start`, `/complete`, ...), not by `PATCH`-ing the `status` field. That way the server can check each transition and return a clear `409` when it isn't allowed. A client can't just send `status: "completed"`.

## Endpoints

### Rider

| Method | Path | What it does |
|---|---|---|
| POST | `/fare-estimates` | Price and ETA for a pickup/dropoff pair and ride type |
| POST | `/rides` | Request a ride (needs the `estimate_id` so the quoted price is honored) |
| GET | `/rides/{ride_id}` | Current state of one ride |
| GET | `/rides?status=completed&limit=20&cursor=...` | Ride history |
| POST | `/rides/{ride_id}/cancel` | Cancel (a fee may apply after the driver is assigned) |
| GET | `/rides/{ride_id}/driver-location` | Latest driver position + ETA (polling fallback) |
| POST | `/rides/{ride_id}/rating` | Rate the driver after completion |
| GET | `/rides/{ride_id}/receipt` | Fare breakdown after the ride |
| GET / POST / DELETE | `/payment-methods`, `/payment-methods/{id}` | Manage saved cards (the card itself is tokenized by the payment provider, the API never sees the PAN) |

### Driver

| Method | Path | What it does |
|---|---|---|
| PUT | `/drivers/me/availability` | `{ "online": true }` |
| PUT | `/drivers/me/location` | Send current position (every few seconds while online) |
| GET | `/drivers/me/offers` | Pending ride offers |
| POST | `/offers/{offer_id}/accept` | Accept, which assigns the driver to the ride |
| POST | `/offers/{offer_id}/decline` | Decline |
| POST | `/rides/{ride_id}/arrive` | Driver is at pickup |
| POST | `/rides/{ride_id}/start` | Rider is in the car |
| POST | `/rides/{ride_id}/complete` | Trip finished, final fare calculated |
| POST | `/rides/{ride_id}/cancel` | Driver-side cancel (with a `reason`) |
| POST | `/rides/{ride_id}/rider-rating` | Rate the rider |

### Real-time updates

Status changes and driver location move fast. Polling `GET /rides/{id}` every second would drain the battery and load the servers. So there is also a stream:

- `GET /rides/{ride_id}/events` as Server-Sent Events (or a WebSocket at `wss://api.example.com/v1/realtime`).
- Events: `ride.status_changed`, `driver.location_updated`, `ride.fare_updated`.
- The REST endpoints stay the source of truth. When the stream drops, the app falls back to polling `GET /rides/{id}` and reconnects with backoff.

## Request / response examples

### Fare estimate

```http
POST /v1/fare-estimates
Authorization: Bearer eyJ...
Content-Type: application/json

{
  "pickup":  { "lat": 37.7749, "lng": -122.4194, "address": "1 Market St" },
  "dropoff": { "lat": 37.7955, "lng": -122.3937, "address": "Ferry Building" },
  "ride_type": "standard"
}
```

```http
HTTP/1.1 200 OK

{
  "estimate_id": "est_3kd92m",
  "ride_type": "standard",
  "price": { "amount": 1250, "currency": "USD" },
  "surge_multiplier": 1.0,
  "pickup_eta_seconds": 240,
  "trip_duration_seconds": 720,
  "distance_meters": 3400,
  "expires_at": "2026-12-11T09:35:00Z"
}
```

### Request a ride

```http
POST /v1/rides
Authorization: Bearer eyJ...
Idempotency-Key: 6f1c2b8e-1d4a-4c55-9a0e-2f7b3c9d1e11
Content-Type: application/json

{
  "estimate_id": "est_3kd92m",
  "payment_method_id": "pm_visa_4242",
  "passengers": 1,
  "note_for_driver": "Blue door next to the cafe"
}
```

```http
HTTP/1.1 201 Created
Location: /v1/rides/ride_8f2kq1
ETag: "v1"

{
  "id": "ride_8f2kq1",
  "status": "requested",
  "rider_id": "usr_19ab",
  "driver": null,
  "vehicle": null,
  "pickup":  { "lat": 37.7749, "lng": -122.4194, "address": "1 Market St" },
  "dropoff": { "lat": 37.7955, "lng": -122.3937, "address": "Ferry Building" },
  "ride_type": "standard",
  "quoted_price": { "amount": 1250, "currency": "USD" },
  "final_price": null,
  "requested_at": "2026-12-11T09:31:12Z",
  "updated_at": "2026-12-11T09:31:12Z"
}
```

### Ride after a driver accepted

```http
GET /v1/rides/ride_8f2kq1

HTTP/1.1 200 OK
ETag: "v3"

{
  "id": "ride_8f2kq1",
  "status": "driver_assigned",
  "driver": { "id": "drv_77x", "first_name": "Sam", "rating": 4.92, "phone_masked": "+1 *** *** 0187" },
  "vehicle": { "make": "Toyota", "model": "Prius", "color": "white", "plate": "7ABC123" },
  "driver_location": { "lat": 37.7712, "lng": -122.4170 },
  "pickup_eta_seconds": 180,
  "...": "other fields as above"
}
```

### Cancel

```http
POST /v1/rides/ride_8f2kq1/cancel
If-Match: "v3"

{ "reason": "changed_plans" }
```

```http
HTTP/1.1 200 OK

{
  "id": "ride_8f2kq1",
  "status": "cancelled",
  "cancelled_by": "rider",
  "cancellation_fee": { "amount": 500, "currency": "USD" }
}
```

### Ride history

```http
GET /v1/rides?status=completed&limit=2

HTTP/1.1 200 OK

{
  "data": [
    { "id": "ride_7a1", "status": "completed", "final_price": { "amount": 1830, "currency": "USD" }, "completed_at": "2026-12-09T18:02:44Z" },
    { "id": "ride_6zz", "status": "completed", "final_price": { "amount": 990,  "currency": "USD" }, "completed_at": "2026-12-08T08:15:03Z" }
  ],
  "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0xMi0wOFQwODoxNTowM1oifQ"
}
```

## Error handling

All errors use one shape, based on RFC 9457 (`application/problem+json`). The frontend can then use a single error handler: show `detail` to the user, branch on `code`, and attach `request_id` to bug reports.

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "https://api.example.com/errors/invalid-ride-state",
  "title": "Ride can't be cancelled",
  "status": 409,
  "code": "INVALID_RIDE_STATE",
  "detail": "The ride is already completed.",
  "request_id": "req_01HZX3K9",
  "current_status": "completed"
}
```

Validation errors also list the fields, so a form can highlight them:

```json
{
  "type": "https://api.example.com/errors/validation",
  "title": "Invalid request",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "errors": [
    { "field": "pickup.lat", "message": "must be between -90 and 90" },
    { "field": "payment_method_id", "message": "is required" }
  ],
  "request_id": "req_01HZX3KA"
}
```

| Status | `code` examples | When |
|---|---|---|
| 400 | `VALIDATION_FAILED` | Bad JSON, missing fields, coordinates out of range |
| 401 | `UNAUTHENTICATED`, `TOKEN_EXPIRED` | No or expired token. The client refreshes the token and retries once |
| 403 | `FORBIDDEN` | A rider calling a driver endpoint, or reading someone else's ride |
| 404 | `RIDE_NOT_FOUND` | Unknown id (also used for rides the caller can't see, so IDs can't be probed) |
| 409 | `INVALID_RIDE_STATE`, `RIDE_ALREADY_ACTIVE`, `OFFER_EXPIRED` | Transition not allowed, rider already has an active ride, another driver accepted first |
| 412 | `PRECONDITION_FAILED` | `If-Match` ETag is stale. The client re-fetches and decides again |
| 422 | `ESTIMATE_EXPIRED`, `OUT_OF_SERVICE_AREA`, `PAYMENT_DECLINED` | Request is valid JSON but can't be processed |
| 429 | `RATE_LIMITED` | Too many requests, see `Retry-After` |
| 500 | `INTERNAL_ERROR` | Unexpected. Only `request_id` is exposed, never stack traces |
| 503 | `SERVICE_UNAVAILABLE` | Maintenance or overload, with `Retry-After` |

"No drivers nearby" is not an HTTP error. The ride request succeeds (`201`), and later the ride moves to `no_driver_found`, which the app gets over the event stream. Matching is asynchronous, so failing the original request wouldn't fit.

Retry rules for the clients:

- `GET`: safe to retry on network errors / 5xx with exponential backoff.
- `POST` with `Idempotency-Key`: retry with the **same** key.
- Never retry 4xx automatically, except 401 (after a token refresh) and 429 (after `Retry-After`).

## Things I'd add next

- Webhooks for business accounts (ride completed, receipt ready).
- Scheduled rides (`scheduled_for` on `POST /rides`).
- An OpenAPI spec generated from the same schemas the server validates against, so the frontend can generate typed clients.
