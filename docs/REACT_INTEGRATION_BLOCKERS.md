# React Integration Blockers and Decisions

Audit-only document. Each blocker below is based on verified frontend code and verified backend controllers/DTOs. Nothing in this document was implemented.

## 1. Severity summary

| ID | Blocker | Severity | Owner |
| --- | --- | --- | --- |
| B1 | Public booking cannot be created; bookings are ADMIN-only | Critical | Backend + Product |
| B2 | Enquiries require `serviceIds`, but the form has no service selection | Critical | Frontend + Product |
| B3 | No public customer account/role; no customer-owned data | Critical (if customer portal expected) | Backend + Product |
| B4 | Enquiry-to-booking conversion requires a linked customer | High | Backend + Admin process |
| B5 | No public availability/quote/pricing endpoint | High (if online booking is expected) | Backend + Product |
| B6 | `guestCount` has no backend field | Medium | Backend or Frontend workaround |
| B7 | No business-contact/settings endpoint | Medium | Backend + Product |
| B8 | Gallery category model differs from portfolio filters | Medium | Frontend mapping or Backend change |
| B9 | Gallery has no video media type | Medium | Backend (or keep videos static) |
| B10 | Gallery images are Google Drive URLs; no upload endpoint | Medium | Backend/Ops |
| B11 | Service model differs (numeric id, one image, no gallery/features/index, inactive included) | Medium | Frontend adapter + Backend enrichment |
| B12 | No admin shell or router in the frontend | Medium (admin work) | Frontend |
| B13 | JWT expires in 1 hour with no refresh endpoint | Medium (admin UX) | Backend |
| B14 | Gallery lists are bare arrays with no total count | Low | Frontend “load more” strategy |
| B15 | No featured-services endpoint | Low | Frontend selection or Backend change |
| B16 | Public enquiry endpoint has no verified rate limiting/captcha | Low/Operational | Backend |
| B17 | Dev origins and ports must match CORS | Low | Ops/Config |
| B18 | Placeholder endpoint `/api/booking-enquiries` is not real | Low | Frontend cleanup |

## 2. Critical blockers

### B1 — Public booking cannot be created

**Evidence**

- `POST /api/v1/bookings` requires `ROLE_ADMIN` in `SecurityConfig`.
- `BookingRequest` requires `customerId` and a non-empty `services[]` of `{ serviceId, quantity }`.
- `BookingService` validates that the customer exists and is active, and that each service exists and is active.
- There is no public “create booking” endpoint.
- The public React form is titled “Book Your Event” but actually creates nothing.

**Impact**

The site cannot complete an online booking. At best it can submit an enquiry, which staff convert later.

**Resolution options**

1. **Recommended product stance:** keep the public site as an enquiry-only funnel and clearly label it “Enquiry,” not “Booking.”
2. Add a backend public booking endpoint with its own anti-abuse controls and a defined customer-resolution policy (an explicitly approved backend change).
3. Build an authenticated admin booking screen and keep booking creation internal (requires B12).

Do not wire the public form to `POST /api/v1/bookings`; it will fail with `401/403` and cannot supply `customerId`.

### B2 — Enquiries require `serviceIds`, but the UI has no service selection

**Evidence**

- `EnquiryRequest.serviceIds` is `@NotEmpty`.
- `EnquiryService` loads each service by id and rejects missing/inactive services.
- The React form has no service field and `buildEnquiryPayload()` emits no `serviceIds`.
- Submitting today does not call the network at all (`submitBookingEnquiry` throws).

**Impact**

A naïve `POST /api/v1/enquiries` with the current payload will return `400`. Enquiry integration cannot work without a product/UI decision.

**Resolution options**

1. Add a required service multi-select to the form, populated from `GET /api/v1/services` (active only), and send numeric ids.
2. Send a single default service id (requires a product decision and is restrictive).
3. Relax `serviceIds` on the backend (a backend change; currently not allowed by the contract).

This is the primary frontend change required for the simplest integration.

### B3 — No public customer account/role

**Evidence**

- `SecurityConfig` exposes only `ROLE_ADMIN` and `ROLE_STAFF`.
- `POST /api/v1/auth/register` is ADMIN-only and creates `ROLE_STAFF`; there is no public registration.
- There is no `ROLE_CUSTOMER` authority or customer-scoped endpoint.
- Customers are created only through `POST /api/v1/customers` (ADMIN) or implicitly by staff workflows.

**Impact**

There is no customer portal, customer login, customer booking history, or self-service. A public user cannot obtain a `customerId`.

**Decision required**

- If the site is a marketing/enquiry site, this is acceptable; the frontend must not promise customer accounts.
- If a customer portal is expected, it is a backend product change, not a frontend task.

## 3. High blockers

### B4 — Enquiry-to-booking conversion requires a linked customer

**Evidence**

- `POST /api/v1/bookings/from-enquiry/{enquiryId}` requires ADMIN.
- The enquiry must be `CONTACTED`, `QUOTATION_SENT`, or `CONFIRMED`.
- `BookingService.createBookingFromEnquiry` requires `enquiry.customerId` to be non-null and resolves that customer.
- Enquiries submitted without `customerId` keep only contact fields and fail conversion with “Enquiry is not associated with a customer.”

**Impact**

Even after public enquiries work, an admin must create/link a customer before converting. This is a workflow requirement and must be communicated in the admin UI; it is not an enquiry-form bug.

### B5 — No public availability/quote/pricing endpoint

**Evidence**

- No public availability, calendar, quote, or price-calculation endpoint was found in the verified controllers.
- `ServiceResponse.basePrice` is display data only; no booking total calculation is exposed publicly.
- Booking creation is internal and requires staff-supplied services.

**Impact**

The public site cannot honestly show “available/unavailable,” calculate a final price, or take a deposit. It can only show base prices and collect an enquiry.

## 4. Medium blockers

### B6 — `guestCount` is not in the backend contract

**Evidence**

- React field: `guestCount` (optional; no validation).
- `EnquiryRequest` has no guest count field.
- `BookingRequest` also has no guest count.

**Impact**

Guest count will be lost unless handled.

**Practical workaround:** fold it into `message`, e.g. append `Expected guests: 250`. This is acceptable for an enquiry but prevents structured reporting. A proper fix requires a backend field.

### B7 — No business-contact/settings endpoint

**Evidence**

- No controller mapping for contact/business settings was found.
- Contact data is hardcoded in `src/data/contactData.js`.
- Footer/contact copy is in i18n.

**Impact**

Staff cannot update phone/email/address/WhatsApp from a CMS or admin panel. Keep it static unless a backend settings module is added.

### B8 — Gallery category mismatch

**Evidence**

- Frontend categories: `All`, `Weddings`, `Tent Decoration`, `Stage Decoration`, `Lighting`.
- Backend `GalleryCategory`: `WEDDING`, `RECEPTION`, `BIRTHDAY`, `ANNIVERSARY`, `ENGAGEMENT`, `BABY_SHOWER`, `CORPORATE`, `OTHER`.

**Impact**

Three frontend categories (`Tent Decoration`, `Stage Decoration`, `Lighting`) have no backend equivalent. API-driven filtering will silently return nothing or require a mapping.

**Resolution:** map to the closest enum, move those thematic filters to a separate tag system (backend change), or re-label UI categories. Do not send free-form category strings to `/gallery/category/{category}`; the backend expects the enum.

### B9 — Gallery has no video media type

**Evidence**

- `GalleryImageResponse` exposes `imageUrl` only.
- Frontend portfolio items support `type: 'image' | 'video'`, `mediaUrl`, `thumbnail`, `ratio`.
- Sample video URLs are static Pexels assets.

**Impact**

Video portfolio items cannot come from the gallery API. Keep them static or add backend video support.

### B10 — Google Drive images and no upload endpoint

**Evidence**

- Backend gallery expects Google Drive links and derives `https://drive.google.com/uc?export=view&id={fileId}`.
- No file-upload endpoint was verified.
- Gallery write operations are ADMIN-only.

**Impact**

- External Drive hosting affects reliability, CSP, caching, and image sizing.
- Adding/removing images requires an admin workflow (B12) plus URL entry, not file upload.
- The frontend needs an image-error fallback.

### B11 — Service model mismatch

**Evidence**

- Frontend services: string ids, 4 hardcoded items, local images, `gallery[]` per service, `index`, feature bullets tied to i18n.
- Backend `ServiceResponse`: numeric `id`, `name`, `description`, `basePrice`, `category`, `active`, `imageUrl`, timestamps.
- `GET /api/v1/services` returns all services, including `active=false`.
- No gallery, features, display order, or category filter parameter exists.

**Impact**

A direct swap is impossible without an adapter. Multi-image service galleries and feature bullets would disappear unless kept static or the backend is extended. The client must also filter inactive services.

### B12 — No admin shell, router, or auth UI

**Evidence**

- `react-router-dom` is not installed or imported.
- `App.jsx` is a linear anchor page.
- No login, token storage, role gate, or admin components exist.

**Impact**

All admin/booking workflows (B1, B4) are blocked on a frontend architecture decision. Adding routing is a new dependency and should be approved. A separate admin entry point is an alternative.

### B13 — JWT expiry with no refresh

**Evidence**

- Backend docs state access token lifetime is 1 hour.
- No refresh endpoint was found.
- Frontend has no auth handling today.

**Impact**

Admin users will be logged out hourly. The client must handle `401` by clearing state and re-authenticating; do not silently retry with an expired token.

### B14 — Gallery pagination has no total count

**Evidence**

- Public gallery endpoints return a bare `List<GalleryImageResponse>`, not a `Page`.
- `page` and `size` are accepted.

**Impact**

The UI cannot show total pages. Use “Load more” until the returned array is shorter than `size`. Do not assume `content`/`totalElements`.

## 5. Low blockers / cleanup

### B15 — No featured-services endpoint

`GET /api/v1/services` has no `featured` flag and no featured endpoint. Home-page featured services must be chosen client-side or added to the backend.

### B16 — Public enquiry anti-abuse

No verified rate limiting or CAPTCHA exists on `POST /api/v1/enquiries`. If spam appears, address it at the API/gateway layer; do not add a client-only “protection” that can be bypassed.

### B17 — CORS and origin matching

Backend defaults allow `http://localhost:3000` and `http://localhost:5173`. Vite defaults to `5173`; keep the app on an allowed origin or update backend configuration deliberately. The API base is `http://localhost:8080`; no `server.port` override was found.

### B18 — Placeholder endpoint is not real

`src/services/bookingService.js` comment references `POST /api/booking-enquiries`. No such backend endpoint exists. The real public endpoint is `POST /api/v1/enquiries`. Remove/replace that reference when integration begins to prevent a fabricated path from entering the codebase.

## 6. Non-blockers (confirmed usable)

- Public service list/detail integration is feasible after an adapter and active-filter (B11).
- Public gallery list/detail/category/featured/search endpoints exist and are public (with B8–B10, B14 caveats).
- Public enquiry submission exists and is public (after B2/B6 field mapping).
- Admin login, JWT, role checks, and all backend admin modules exist and are documented.
- CORS already covers the default Vite dev origin.
- Backend validation/error contract is consistent enough for a shared fetch client.

## 7. Decisions needed before implementation

1. **Is the public site an enquiry funnel or a real booking engine?** This determines whether B1/B5 require backend work.
2. **Which services should an enquiry reference?** Required for B2 (multi-select vs fixed default).
3. **How should `guestCount` be handled?** Fold into `message` (quick) or add a backend field (structured).
4. **Can portfolio categories change?** Required for B8; the current three decorative categories do not exist in the backend enum.
5. **Are video portfolio items required from the API?** If yes, backend support is needed (B9).
6. **Is an authenticated admin area in scope?** If yes, approve routing and auth architecture (B12/B13).
7. **Is a customer portal in scope?** If yes, backend roles/endpoints are required (B3).

## 8. Recommended path if no backend changes are permitted

1. Re-label the public form as **Enquiry** and keep WhatsApp as the handoff.
2. Add a required service selector and submit to `POST /api/v1/enquiries`.
3. Append `guestCount` to `message`.
4. Integrate public services and gallery read-only with adapters, active filtering, enum category mapping, image-only rendering, and static fallbacks.
5. Keep contact info, hero, about, why-choose-us, and videos static.
6. Do not add booking, customer accounts, or admin UI; those require the decisions above.

## 9. Verification notes

- Frontend audit confirmed no network layer: no `fetch`, Axios, router, `.env`, auth state, or admin routes.
- Backend audit confirmed the endpoint/authorization statements above in `SecurityConfig`, `AuthController`, `ServiceController`, `GalleryController`, `EnquiryController`, `BookingController`, and the related DTOs/services.
- No source file was modified while producing this document.
