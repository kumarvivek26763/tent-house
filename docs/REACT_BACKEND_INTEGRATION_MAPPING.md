# React ↔ Spring Boot Integration Mapping

Audit-only document. No React or backend source was modified to produce this mapping.

## 1. Verification basis

| Source | Location | Status |
| --- | --- | --- |
| React project | `C:\Users\vivek\Desktop\tent house` | Inspected (all files under `src`, root config, `index.html`, `public/`) |
| Spring Boot project | `C:\Users\vivek\Desktop\vivek-tent-house-backend\vivek-tent-house-backend` | Inspected (controllers, services, DTOs, enums, `SecurityConfig`, `application.properties`) |
| Backend inventory | backend `docs/BACKEND_API_INVENTORY.md` | Read |
| Backend contracts | backend `docs/BACKEND_API_CONTRACTS.md` | Read |
| Auth/security | backend `docs/BACKEND_AUTH_SECURITY.md` | Read |
| Readiness assessment | backend `docs/REACT_INTEGRATION_READINESS.md` | Read |

Every endpoint in this document was confirmed against an actual controller mapping and/or the backend documentation. No endpoint was invented.

## 2. Verified frontend baseline

- Single-page application; **no router** (`react-router` is not installed or imported).
- **No HTTP client**: no `fetch`, no `axios`, no `XMLHttpRequest`, no API base URL, no `.env` file, no `VITE_*` variable.
- All content is **static**: `src/data/*`, `src/components/Services/ServicesData.js`, and copy in `src/i18n/translations/{en,hi}.js`.
- `src/services/bookingService.js` exists but its submit function **intentionally throws**; the form currently hands off to WhatsApp.
- No authentication, token storage, login page, protected routes, role checks, or admin UI.
- No loading/error states for remote data (none is fetched).
- Local images live in `public/`; some sample media is hot-linked from Pexels.
- Vite default dev origin is `http://localhost:5173`; backend default port is `8080` (no `server.port` override).

## 3. Status legend

| Status | Meaning |
| --- | --- |
| READY | Matching backend endpoint exists and the existing frontend need can use it as-is. |
| MISMATCH | Endpoint exists but request/response shape or naming differs from the current frontend model. |
| MISSING | Required backend functionality does not exist. |
| STATIC | Content should remain frontend-managed. |
| NOT_IMPLEMENTED | Frontend functionality does not exist yet (even if a backend endpoint exists). |
| NEEDS_REVIEW | Insufficient information to decide. |

## 4. Mapping table

| Frontend Component | Current Data Source | Required Backend Endpoint | HTTP Method | Authentication | Integration Status |
| --- | --- | --- | --- | --- | --- |
| `Hero/ViewfinderHero`, `Hero/ViewfinderImage` | `src/data/heroData.js` + `i18n` | — | — | — | STATIC |
| `ui/navigation-1`, `Footer/FooterNavigation` | `src/data/navigationData.js` + `i18n` | — | — | — | STATIC |
| `Footer/FooterBrand`, `Footer/FooterServices`, `Footer/FooterBottom` | `i18n` text | — | — | — | STATIC |
| `Footer/FooterContact`, `ContactBooking/ContactInformation`, `ContactBooking/WhatsAppOptions` | `src/data/contactData.js` (phones, email, address, WhatsApp numbers) | — (no business-contact/settings endpoint exists) | — | — | STATIC / MISSING (if backend-managed contact info is desired) |
| **Home — featured services** (not currently rendered) | Does not exist | `GET /api/v1/services` (filter `active === true`; no public "featured" endpoint) | GET | PUBLIC | NOT_IMPLEMENTED |
| **Home — featured gallery** (not currently rendered) | Does not exist | `GET /api/v1/gallery/featured?page=&size=` | GET | PUBLIC | NOT_IMPLEMENTED |
| `About/AboutSection` (copy, heading, highlights) | `i18n` (`about`) | — | — | — | STATIC |
| `About/AboutSection` (image) | Local `/Images/about-venue.webp` | — | — | — | STATIC |
| `Services/ServicesSection` (list) | `ServicesData.js` — 4 hardcoded services with string ids, local `image`, `gallery[]`, `index` | `GET /api/v1/services` | GET | PUBLIC | MISMATCH — backend uses numeric `id`, single `imageUrl`, no `gallery`, `index`, or feature list; returns inactive services too |
| `Services/ServiceCard` (title, description, features) | `i18n.services.items` keyed by static string id | `GET /api/v1/services/{id}` | GET | PUBLIC | MISMATCH — backend id is numeric and copy comes from `name`/`description`; features are not modelled |
| `Services/ServiceDetail` (hero image + 4 gallery thumbs) | Local `public/services/*.jpg` | `GET /api/v1/services/{id}` | GET | PUBLIC | MISMATCH — backend exposes one `imageUrl` only; no multi-image gallery |
| Services — category filtering | Not implemented in UI | `GET /api/v1/services` (no category query parameter) | GET | PUBLIC | NOT_IMPLEMENTED / MISSING (backend has no filter parameter) |
| Services — active/published filtering | Not implemented in UI | `GET /api/v1/services` (returns all, including `active=false`) | GET | PUBLIC | MISMATCH — client-side `active === true` filter required |
| `Portfolio/PortfolioSection`, `PortfolioGallery`, `PortfolioCard` | `src/data/portfolioData.js` — 12 hardcoded items; categories `Weddings`, `Tent Decoration`, `Stage Decoration`, `Lighting`; images **and videos** | `GET /api/v1/gallery?page=&size=` | GET | PUBLIC | MISMATCH — backend categories are `WEDDING/RECEPTION/BIRTHDAY/ANNIVERSARY/ENGAGEMENT/BABY_SHOWER/CORPORATE/OTHER`; image-only (Google Drive URLs); no `type`, `thumbnail`, or `ratio`; returns a bare array limited by page size |
| `Portfolio/PortfolioFilters` (category buttons) | `usePortfolioFilters.js` local list | `GET /api/v1/gallery/category/{category}?page=&size=` | GET | PUBLIC | MISMATCH — category names/enums must be mapped; no "All" endpoint (use `GET /gallery`) |
| Portfolio — featured selection | Local `featured` flag (not consumed by UI) | `GET /api/v1/gallery/featured?page=&size=` | GET | PUBLIC | NOT_IMPLEMENTED |
| Portfolio — search | Not implemented | `GET /api/v1/gallery/search?title=&page=&size=` | GET | PUBLIC | NOT_IMPLEMENTED |
| `Portfolio/PortfolioLightbox` (image) | `item.mediaUrl` (Pexels) | `GET /api/v1/gallery/{id}` or list payload `imageUrl` | GET | PUBLIC | MISMATCH — backend returns a Google Drive display URL, not a general media URL |
| `Portfolio/PortfolioVideoPlayer` (video) | Pexels MP4 URLs | — (gallery model has no video media type) | — | — | MISSING |
| `Portfolio/PortfolioHeader`, section notice | `i18n` | — | — | — | STATIC |
| `WhyChooseUs/WhyChooseUsSection`, `WhyChooseUsHeader`, `WhyChooseUsFeatures`, `WhyChooseUsFeatureCard` | `src/data/whyChooseUsData.js` + `i18n` | — | — | — | STATIC |
| `WhyChooseUs/WhyChooseUsImage` | Pexels sample image URL | — | — | — | STATIC |
| `ContactBooking/BookingForm` — submit enquiry | Local state + `bookingValidation.js`; `submitBookingEnquiry()` currently throws | `POST /api/v1/enquiries` | POST | PUBLIC | MISMATCH — payload differs (see §5); backend also requires non-empty `serviceIds` |
| `BookingForm` — full name / phone / email | `fullName`, `phone`, `email` | `customerName`, `customerPhone`, `customerEmail` in `EnquiryRequest` | POST | PUBLIC | MISMATCH — field-name mapping required |
| `BookingForm` — event type / date / location | `eventType`, `eventDate`, `eventLocation` | Same names in `EnquiryRequest` | POST | PUBLIC | READY (after client-side enum/date formatting) |
| `BookingForm` — message | `message` | `message` | POST | PUBLIC | READY |
| `BookingForm` — expected guest count | `guestCount` (range string) | No such field in `EnquiryRequest` | POST | PUBLIC | MISSING — must be folded into `message` or added to backend |
| `BookingForm` — service selection | Not present in UI | `serviceIds` (required, non-empty) in `EnquiryRequest` | POST | PUBLIC | MISMATCH — UI must add service selection or a default mapping |
| Form validation | `src/utils/bookingValidation.js` (client-side only) | Bean validation on `EnquiryRequest` | POST | PUBLIC | READY — client rules exist; server rules differ (no guest count; `serviceIds` required) |
| `bookingService.buildEnquiryPayload()` | Local mapper (future API shape) | `POST /api/v1/enquiries` | POST | PUBLIC | MISMATCH — emits `fullName/phone/guestCount`, not backend DTO |
| `bookingService.submitBookingEnquiry()` | Intentionally throws | `POST /api/v1/enquiries` | POST | PUBLIC | NOT_IMPLEMENTED — no network call exists |
| Public "Book Your Event" / direct booking | Form is labelled booking but behaves as enquiry | `POST /api/v1/bookings` | POST | ADMIN | MISSING — no public booking endpoint; `POST /bookings` is admin-only and needs `customerId` + `services[]` |
| Booking creation from an enquiry | Not present | `POST /api/v1/bookings/from-enquiry/{enquiryId}` | POST | ADMIN | NOT_IMPLEMENTED — backend exists; frontend admin flow absent |
| Booking date/event details on public site | `BookingForm` fields | Enquiry fields only; booking DTO requires `customerId` and `services` | — | — | MISMATCH — public user cannot supply a valid `customerId` |
| `ContactBooking/ContactBookingSection` header copy | `i18n` | — | — | — | STATIC |
| **Admin — authentication** (login) | Does not exist | `POST /api/v1/auth/login` | POST | PUBLIC | NOT_IMPLEMENTED |
| Admin — current user / session check | Does not exist | `GET /api/v1/auth/me` | GET | AUTH | NOT_IMPLEMENTED |
| Admin — logout | Does not exist | `POST /api/v1/auth/logout` | POST | AUTH | NOT_IMPLEMENTED |
| Admin — create staff account | Does not exist | `POST /api/v1/auth/register` | POST | ADMIN | NOT_IMPLEMENTED |
| Admin — dashboard overview + analytics | Does not exist | `GET /api/v1/dashboard/overview` (+20 other dashboard endpoints) | GET | ADMIN | NOT_IMPLEMENTED |
| Admin — customers | Does not exist | `GET/POST /api/v1/customers`, `GET/PUT/DELETE /api/v1/customers/{id}` | GET/POST/PUT/DELETE | GET: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — enquiries | Does not exist | `GET /api/v1/enquiries`, `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` | GET/PUT/PATCH/DELETE | GET: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — bookings | Does not exist | `GET /api/v1/bookings`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `/cancel`, `/complete` | GET/POST/PUT/PATCH | GET: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — payments | Does not exist | `GET /api/v1/payments`, `POST`, `GET /booking/{bookingId}`, `/summary`, `PATCH /{id}/status` | GET/POST/PATCH | GET: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — expenses | Does not exist | `GET /api/v1/expenses` + summary/filter endpoints, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` | GET/POST/PUT/PATCH/DELETE | ADMIN | NOT_IMPLEMENTED |
| Admin — inventory | Does not exist | `GET /api/v1/inventory` + search/low-stock/allocation endpoints | GET/POST/PUT/PATCH/DELETE | Read/allocation: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — invoices | Does not exist | `GET /api/v1/invoices` (`Page<T>`), `POST`, `PUT`, `PATCH /issue`, `/cancel`, `/payment-status`, `GET /{id}/pdf` | GET/POST/PUT/PATCH | Read/PDF: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — staff | Does not exist | `GET /api/v1/staff`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` | GET/POST/PUT/PATCH/DELETE | Read: STAFF+; writes: ADMIN | NOT_IMPLEMENTED |
| Admin — gallery management | Does not exist | `GET /api/v1/gallery/admin`, `POST /api/v1/gallery`, `PUT/PATCH/DELETE /api/v1/gallery/admin/{id}...` | GET/POST/PUT/PATCH/DELETE | ADMIN | NOT_IMPLEMENTED |

## 5. `ContactBooking` behavior — exact finding

`BookingForm` is a **public enquiry form with a booking-style heading**, not a booking-creation form.

- Heading: “Book Your Event”; submit button: “Send Enquiry”.
- Fields: `fullName`, `phone`, `email`, `eventType`, `eventDate`, `eventLocation`, `guestCount`, `message`.
- Validation: client-side only, via `src/utils/bookingValidation.js` (required name/phone/event type/date/location; Indian mobile rule; email optional; date cannot be in the past).
- Submission: `handleSubmit` only validates and sets `enquiryReady`; it does **not** call the network. The user is then offered WhatsApp links built by `bookingService.buildWhatsAppUrl()`.
- `submitBookingEnquiry()` explicitly throws, so no enquiry is ever stored today.
- No service selection, no quantity, no agreed price, no customer id.

Verified backend contract for a public enquiry (`POST /api/v1/enquiries`, PUBLIC):

```json
{
  "customerName": "required, max 100",
  "customerPhone": "required, max 15",
  "customerEmail": "optional, valid email, max 150",
  "eventType": "required, max 100",
  "eventDate": "required, yyyy-MM-dd",
  "eventLocation": "required, max 255",
  "message": "optional, max 5000",
  "serviceIds": ["required, non-empty array of existing service ids"],
  "customerId": "optional; must already exist if supplied"
}
```

Consequences:

1. `serviceIds` is mandatory, but the current UI has no service picker. Submission cannot succeed without either adding a picker or choosing a default service set.
2. `guestCount` has no backend field. It must be appended to `message` (lossy) or modelled in a backend change.
3. Omitting `customerId` stores the contact fields on the enquiry only and does **not** create a `Customer` record (verified in `EnquiryService.resolveCustomer`).
4. The form must not be wired to `POST /api/v1/bookings`; that endpoint is ADMIN-only and requires `customerId` plus `services[]` with `serviceId`/`quantity`.
5. Converting an enquiry to a booking (`POST /bookings/from-enquiry/{enquiryId}`) is ADMIN-only, requires the enquiry to be `CONTACTED`, `QUOTATION_SENT`, or `CONFIRMED`, and requires the enquiry to be linked to a customer (`BookingService.createBookingFromEnquiry`). Enquiries created without `customerId` cannot be converted until a customer is linked.

## 6. Backend public surface actually usable by the current site

Confirmed from `SecurityConfig` and controllers:

| Method | Path | Verified access |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | PUBLIC |
| POST | `/api/v1/enquiries` | PUBLIC |
| GET | `/api/v1/services` | PUBLIC |
| GET | `/api/v1/services/{id}` | PUBLIC |
| GET | `/api/v1/gallery` | PUBLIC (published only) |
| GET | `/api/v1/gallery/{id}` | PUBLIC (published only) |
| GET | `/api/v1/gallery/category/{category}` | PUBLIC (published only) |
| GET | `/api/v1/gallery/featured` | PUBLIC (published + featured) |
| GET | `/api/v1/gallery/search?title=` | PUBLIC (published only) |

Everything else requires `ROLE_ADMIN` or `ROLE_STAFF` (see §4 admin rows). `POST /api/v1/auth/register` is **ADMIN-only** and creates `ROLE_STAFF`; there is no public registration and no `ROLE_CUSTOMER`.

## 7. Summary counts (frontend-facing rows)

Mixed-status rows are counted by their primary status; the contact row also notes `MISSING`, and the service-category-filter row also notes `MISSING`.

| Status | Count | Notable items |
| --- | ---: | --- |
| STATIC | 10 | Hero, nav, footer, about, why-choose-us, contact details, section copy |
| READY | 3 | Enquiry `eventType`/`eventDate`/`eventLocation`, `message`, validation existence |
| MISMATCH | 12 | Services list/detail, portfolio list/filter/lightbox, enquiry payload fields, active filtering |
| MISSING | 3 | Public booking, guest count field, gallery video support |
| NOT_IMPLEMENTED | 21 | Featured sections, gallery search/featured, auth/admin modules |
| NEEDS_REVIEW | 0 | — |

## 8. Important verified constraints affecting the mapping

1. `GET /api/v1/services` returns **all** services, including `active=false`; the client must filter `active === true`.
2. Gallery public endpoints return a **bare JSON array**, not a Spring `Page`. `page`/`size` exist, but there is no total count or next-page metadata.
3. Gallery images must be Google Drive file URLs (`https://drive.google.com/file/d/{id}/view`); the backend stores/derives `https://drive.google.com/uc?export=view&id={id}`. No upload endpoint exists.
4. Gallery categories are a fixed enum; the current portfolio categories are free-form display names and do not match.
5. Bookings are ADMIN-only; the public site cannot create one directly.
6. There is no `ROLE_CUSTOMER`, no customer-owned data access, and no customer portal.
7. Invoice lists return `Page<T>` (`response.data.content`); most other lists return bare arrays.
8. CORS defaults to `http://localhost:3000` and `http://localhost:5173`; the Vite app must run on an allowed origin or the backend configuration must change.
