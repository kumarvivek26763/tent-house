# React Integration Architecture (Planning Only)

This document describes how to integrate the existing Vivek Tent House React/Vite frontend with the verified Spring Boot API. It is a design plan only. **No source code was changed, no packages were installed, and no integration was implemented.**

## 1. Current frontend reality

| Area | Verified current state |
| --- | --- |
| Build | Vite 8, React 19.2.8, Tailwind, Framer Motion, GSAP, Lenis, lucide-react |
| Entry | `src/main.jsx` → `src/App.jsx` |
| Navigation | Single-page anchor scrolling; **no router** |
| HTTP | **None** — no `fetch`, Axios, API client, interceptors, base URL, or `.env` |
| Data | Static modules under `src/data`, `src/components/Services/ServicesData.js`, and i18n copy |
| Auth | None — no login, token storage, route guard, roles, or admin area |
| Media | Local files in `public/` plus Pexels sample URLs |
| Contact | Static phone/email/address/WhatsApp in `src/data/contactData.js` |
| Enquiry | Validated locally, then hands off to WhatsApp; network submit deliberately throws |

## 2. Integration principles

1. **Preserve the current visual design and content structure.** Add data adapters and hooks; do not replace markup or styling.
2. **Only verified endpoints.** Public integration is limited to login, services, gallery, and enquiries. Bookings and all admin modules require authentication and must not be called from the public site.
3. **No new HTTP dependency required.** Use the built-in `fetch` with a small shared wrapper; Axios is not installed.
4. **Adapters at the boundary.** Convert backend DTOs into the existing UI models (`ServiceResponse` → service card shape, `GalleryImageResponse` → portfolio item shape) so components stay unchanged.
5. **Static-first fallback.** If an API call fails, keep the current static content available rather than rendering an empty/broken page.
6. **No secrets in the frontend.** Only the API base URL is public configuration.
7. **Do not label an enquiry as a booking.** The public form creates an enquiry; booking creation is an internal, authenticated operation.

## 3. Proposed frontend structure

New code only, added incrementally:

```text
src/
  api/
    client.js              # fetch wrapper, base URL, JSON/error normalization, timeout
    endpoints.js           # verified path constants only
    servicesApi.js         # GET /api/v1/services, GET /api/v1/services/{id}
    galleryApi.js          # GET /api/v1/gallery, /{id}, /category/{category}, /featured, /search
    enquiriesApi.js        # POST /api/v1/enquiries
    authApi.js             # POST /auth/login, GET /auth/me, POST /auth/logout (future/admin)
    bookingsApi.js         # future ADMIN-only; not used by public UI
  adapters/
    serviceAdapter.js      # ServiceResponse -> ServicesData-shaped view model
    galleryAdapter.js      # GalleryImageResponse -> PORTFOLIO_ITEMS-shaped view model
  hooks/
    useServices.js         # loading/error/data + static fallback
    useGallery.js          # filtering/pagination + static fallback
    useEnquirySubmit.js    # submit state + field mapping + error display
  config/
    env.js                 # import.meta.env.VITE_API_BASE_URL with localhost default
  auth/                    # future only: AuthContext, token storage, guards
  admin/                   # future only: separate admin routes/screens
```

Notes:

- `src/api/endpoints.js` should contain **only** paths confirmed in `REACT_BACKEND_INTEGRATION_MAPPING.md`.
- Do not keep or use the placeholder `POST /api/booking-enquiries` path in `bookingService.js`; it is not a real backend endpoint.
- `bookingService.js` can stay as the WhatsApp/presentation helper; move network submission to `enquiriesApi.js`.

## 4. Environment and transport

### 4.1 Environment

No `.env` exists today. Propose a single public variable:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Resolve in `src/config/env.js`:

```js
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8080';
```

API paths already include `/api/v1`; do not add it a second time.

### 4.2 CORS

Verified backend default:

```
app.cors.allowed-origins=http://localhost:3000,http://localhost:5173
```

The Vite dev server defaults to `http://localhost:5173`, which is allowed. Do not change CORS merely to make integration work; if the frontend runs on another origin, update the backend configuration deliberately.

### 4.3 Shared fetch client

`src/api/client.js` should:

- Join `API_BASE_URL` + path, set `Content-Type: application/json` and `Accept: application/json`.
- Parse JSON safely; handle `204 No Content`.
- Normalize errors from the backend shape:
  ```json
  { "timestamp": "...", "status": 400, "error": "Bad Request", "message": "...", "path": "/api/v1/..." }
  ```
  Validation failures may also return `errors: { field: message }`.
- Throw a typed `ApiError { status, message, fieldErrors, raw }` for UI handling.
- Add `Authorization: Bearer <token>` **only** when a token is explicitly passed (no token on public calls).
- Use `AbortController` for a client-side timeout (e.g., 15 s) and cancellation on unmount.
- Never log tokens, phone numbers, emails, or full enquiry payloads.

### 4.4 Authentication transport (future)

- Login: `POST /api/v1/auth/login` with `{ "username", "password" }`; response `{ accessToken, tokenType, expiresIn, user }`.
- Send `Authorization: Bearer <accessToken>` for protected calls.
- Store tokens with an explicit decision: `sessionStorage` is safer than `localStorage` for XSS exposure; either is readable by JavaScript, so CSP and dependency hygiene matter. Do not place tokens in URLs.
- On `401`, clear auth state and redirect to login.
- There is no refresh endpoint; token lifetime is 1 hour. Re-login on expiry.
- There is **no customer role**; only `ROLE_ADMIN` and `ROLE_STAFF`. Public customer accounts do not exist.

## 5. Read-path integration

### 5.1 Services

- Fetch once on the Services section mount via `GET /api/v1/services`.
- **Filter `active === true`** client-side; the endpoint returns inactive services.
- Adapter must generate UI fields the backend does not provide:
  - `id`: string form of numeric backend id (to preserve existing string-id logic) or refactor callers to numeric ids.
  - `image`: `imageUrl` or the existing local image when null.
  - `gallery`: either a single-image array from `imageUrl` or keep local gallery/static fallback.
  - `index`: display order derived from array position.
  - `features`/copy: keep i18n copy keyed by stable service ids, or render backend `name`/`description`.
  - `category`: render backend `category` if useful; do not assume the current categories exist.
- There is **no per-service gallery** and **no category filter parameter** in the backend. Do not promise those in UI unless the backend is extended.
- Detail: `GET /api/v1/services/{id}` using the numeric id. Treat the endpoint as optional if the list payload is sufficient.

### 5.2 Gallery / Portfolio

- Fetch `GET /api/v1/gallery?page=0&size=...`; the response is a bare array.
- Public endpoints return **published images only**.
- Adapter:
  - `id` ← backend `id`
  - `title`/`alt` ← `title`
  - `category` ← map `GalleryCategory` enum to the UI label
  - `mediaUrl` ← `imageUrl` (Google Drive display URL)
  - `type` ← `"image"` (all backend records are images)
  - `featured` ← `featured`
  - `thumbnail`/`ratio` ← omit or derive a stable aspect ratio; backend has no such fields
- Category mapping must be explicit:

  | Backend `GalleryCategory` | Suggested UI label |
  | --- | --- |
  | `WEDDING` | Weddings |
  | `RECEPTION` | Reception |
  | `BIRTHDAY` | Birthday |
  | `ANNIVERSARY` | Anniversary |
  | `ENGAGEMENT` | Engagement |
  | `BABY_SHOWER` | Baby Shower |
  | `CORPORATE` | Corporate |
  | `OTHER` | Other |

  The current UI categories `Tent Decoration`, `Stage Decoration`, and `Lighting` have no backend enum equivalent; they must be re-labelled, mapped to `OTHER`, or supported by a backend change. The `"All"` filter uses `GET /api/v1/gallery` (no category path).
- Featured: `GET /api/v1/gallery/featured?page=&size=`.
- Search: `GET /api/v1/gallery/search?title=&page=&size=`.
- **Videos are unsupported** by the gallery API. Keep existing Pexels video items static or hide video items when using API data.
- Pagination: since responses are bare arrays, implement “Load more” with `page` increment and stop when `items.length < size`; never assume a total count.
- If an image fails to load from Google Drive, show the existing static fallback rather than a broken tile.

### 5.3 Static content

Keep frontend-managed until a verified endpoint exists:

- Hero media/copy, About, Why Choose Us, footer copy, navigation labels.
- Contact phone/email/address/WhatsApp — **no backend business-settings endpoint exists**.
- Section headings and all i18n copy.

Do not invent `/api/v1/contact` or settings endpoints.

## 6. Enquiry submission flow

Current flow: validate → unlock WhatsApp → user sends manually.

Proposed flow (future implementation):

1. User fills the existing form.
2. Client validation runs (reuse `bookingValidation.js`).
3. Add a service selection step or a deterministic default set of service ids, because `EnquiryRequest.serviceIds` is **required and non-empty**. Validate at least one is selected.
4. Map fields:
   ```js
   {
     customerName: fullName,
     customerPhone: phone,
     customerEmail: email || null,
     eventType,
     eventDate,                 // ensure yyyy-MM-dd
     eventLocation,
     message: [message, guestCount ? `Expected guests: ${guestCount}` : null]
       .filter(Boolean).join('\n\n'),
     serviceIds: [/* numeric ids from GET /services */],
   }
   ```
   Do not send `guestCount` as a top-level field; the backend rejects/implicitly ignores unknown properties depending on Jackson configuration, and it is not in the contract.
5. `POST /api/v1/enquiries` (PUBLIC).
6. On `201`, show success and keep WhatsApp as an optional follow-up. Do not claim a booking was created.
7. On `400`, display normalized field errors; on network failure, keep the form values and offer retry.
8. Disable double-submit; use an `AbortController` where appropriate.

Important: without `customerId`, the backend stores the enquiry’s contact fields but does **not** create a `Customer`. Such an enquiry cannot be converted to a booking until an admin creates/links a customer. This is a business-process blocker, not a UI bug.

## 7. Booking and admin architecture (future, separate from public site)

Public site must not call these. They belong to an authenticated internal app:

- `POST /api/v1/bookings` (ADMIN) — needs `customerId`, `services[]` (`serviceId`, `quantity`), event fields, `notes`. No customer email/phone/guest count.
- `POST /api/v1/bookings/from-enquiry/{enquiryId}` (ADMIN) — enquiry must be in `CONTACTED`, `QUOTATION_SENT`, or `CONFIRMED` and linked to a customer.
- `GET/PUT/PATCH /api/v1/bookings...` (read STAFF+; writes ADMIN).
- Admin areas: `/api/v1/customers`, `/enquiries`, `/payments`, `/expenses`, `/inventory`, `/invoices`, `/staff`, `/dashboard`, `/gallery/admin`.
- Auth: `POST /auth/login` (PUBLIC), `GET /auth/me` (AUTH), `POST /auth/logout` (AUTH), `POST /auth/register` (ADMIN, creates `ROLE_STAFF`).
- Adding an admin area will require a routing decision. `react-router-dom` is not currently installed; adding it is a new dependency and should be a deliberate, approved step. Alternatively, a separate admin entry point can be used. Do not mix admin routes into the public anchor-page bundle without code-splitting.

Recommended route gating (when implemented): check `GET /auth/me` on load, require `ROLE_ADMIN`/`ROLE_STAFF`, redirect unauthenticated users to login, and hide admin navigation from public users. This is authorization-in-depth only; the backend remains the source of truth.

## 8. State and error handling

- Use local component state/hooks; no global store is currently installed and none is required for public data.
- Each remote section exposes `{ data, loading, error, retry }`.
- Render the current static content as fallback when the API is unavailable.
- Distinguish: network error, `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `5xx` server error.
- For page-based endpoints (`invoices`), read `response.content`; for non-paged endpoints, expect a bare array.
- Never display raw backend stack traces or internal messages to end users; log only sanitized diagnostics in development.

## 9. Security considerations

- No API keys or JWT secret in React; only `VITE_API_BASE_URL`.
- Do not use `dangerouslySetInnerHTML` for backend text.
- Treat backend `description`/`message` as plain text.
- Only allow `http(s)` image URLs; validate/sanitize if a URL is rendered directly.
- Enquiry endpoint is public and has no verified rate limiting/captcha; if spam becomes a problem, that is a backend change, not a client workaround.
- JWT in web storage is XSS-readable; keep dependencies audited and consider a strict CSP.
- CORS is origin allow-listing, not authentication.

## 10. Suggested implementation sequence (not executed)

| Phase | Work | Why |
| --- | --- | --- |
| 0 | Decide API base URL and confirm dev origin is `http://localhost:5173` | CORS is already configured for it |
| 1 | Add `config/env.js` + `api/client.js` + tests/mocks | Foundation; no UI change |
| 2 | Integrate public services with adapter + `active` filter + static fallback | Lowest-risk read path |
| 3 | Integrate public gallery with category mapping, image-only handling, “Load more” | Read path; video gap must be accepted or deferred |
| 4 | Integrate enquiry submission after adding service selection and field mapping | Requires UI/product decision on services + guest count |
| 5 | Add admin login + protected admin area (routing decision required) | Enables bookings, enquiries, and ops modules |
| 6 | Integrate admin modules: dashboard → enquiries → customers → bookings → payments/invoices/expenses/inventory/staff | Auth + role-gated |
| 7 | End-to-end verification: CORS, JWT expiry, validation errors, empty/loading states, mobile | Final QA |

## 11. Verification checklist for future implementation

- [ ] No request is made to an unverified path; `/api/booking-enquiries` is not used.
- [ ] Public calls send no `Authorization` header.
- [ ] Admin calls attach the bearer token and handle `401`/`403`.
- [ ] `serviceIds` is always non-empty and numeric.
- [ ] `guestCount` is folded into `message` or a backend field is added.
- [ ] Inactive services are hidden.
- [ ] Gallery categories map to the backend enum; video items do not break the grid.
- [ ] Google Drive image failures produce a fallback, not a broken tile.
- [ ] Enquiry success says “enquiry received,” not “booking confirmed.”
- [ ] Static content remains intact when the API is down.
- [ ] No secrets are committed; `.env` is git-ignored if created.
- [ ] Existing visual design and animations are unchanged.
