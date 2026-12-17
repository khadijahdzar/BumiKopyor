# BumiKopyor Frontend

Frontend marketplace built with React, Vite, and JavaScript. This repository currently contains the frontend only; it does not include an API or database.

## Development

```sh
npm install
npm run dev
npm run lint
npm run build
```

## Google admin sign-in

Copy `.env.example` to `.env` and set `VITE_GOOGLE_CLIENT_ID` and `VITE_API_BASE_URL`. The local `.env` is ignored by Git. Add the frontend's development and production origins to the OAuth client's authorized JavaScript origins in Google Cloud Console, then restart Vite after changing environment values.

Admin Google login obtains a CSRF token from the backend, posts the Google ID token to `/api/auth/google`, and includes cookies on API requests. The backend verifies the token and assigns admin role from its server-side `Google:AdminEmails` configuration. Configure that list with .NET User Secrets in development or `Google__AdminEmails` in deployment; do not put the admin allowlist in a `VITE_` variable. The backend must allow the frontend origin in CORS with credentials enabled.

## Source layout

- `src/pages/` contains public and admin pages.
- `src/components/` contains shared navigation, layout, and UI components.
- `src/context/` contains authentication state scaffolding and in-memory cart state.
- `src/data/` contains local product, article, and admin example data.
- `public/assets/` contains static images and icons.

## Current integration boundaries

- Product, farm, article, and admin dashboard data are local examples, not database records.
- Cart state is held in browser memory and is not persistent. Public login forms do not create an authenticated session.
- The profile page uses clearly labeled sample data and in-memory edits only. Address management and order history are frontend previews, not database records.
- Email sign-in forms and public Google sign-in buttons are UI only. Admin Google sign-in uses the backend session; admin APIs must continue enforcing roles server-side.
- Checkout includes Midtrans method-selection and COD UI only. It does not create an order, open a payment gateway, generate a QR code, or process payment; unavailable submissions preserve the cart.
- COD eligibility, carrier prices, and fees are not verified. The development-only COD selector and payment-result previews are simulations and never represent real transactions.
- No Midtrans SDK credentials or Server Key belong in the frontend. A future backend must issue Snap Tokens and provide authoritative order/payment status.
- Admin routes are guarded in the frontend for navigation only. They are not secure without server-side authentication, role checks, and protected API endpoints.
- The farm map uses an external OpenStreetMap embed. Verified farm coordinates and map data are not yet available.
- Forms, uploads, validation, and administrative mutations need server-side validation and API integration before production use.
- `/syarat-ketentuan` and `/kebijakan-privasi` contain initial legal drafts that must be reviewed and aligned with actual service and data practices before publication.

## Main routes

- `/` — home
- `/produk` — product catalog; `/produk/:id` — product detail
- `/kebun` — farm map and information
- `/edukasi` — articles; `/edukasi/:id` — article detail
- `/masuk` and `/login`, `/daftar` and `/register` — public authentication forms; Google buttons are not connected to OAuth
- `/profil` — frontend-only profile, saved-address, and sample order-history preview
- `/syarat-ketentuan` and `/kebijakan-privasi` — initial legal drafts
- `/keranjang` and `/checkout` — cart and frontend-only checkout
- `/pembayaran/hasil` — payment result placeholder; `?preview=1&status=...` previews are development-only simulations
- `/admin` — admin area, redirected to `/admin/masuk` without a verified admin session

The frontend `BACKEND TODO` comments mark specific integration points for future backend work.
