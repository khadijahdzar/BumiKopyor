# BumiKopyor Frontend

Frontend marketplace built with React, Vite, and JavaScript. This repository currently contains the frontend only; it does not include an API or database.

## Development

```sh
npm install
npm run dev
npm run lint
npm run build
```

## Source layout

- `src/pages/` contains public and admin pages.
- `src/components/` contains shared navigation, layout, and UI components.
- `src/context/` contains in-memory authentication and cart state.
- `src/data/` contains local product, article, and admin example data.
- `public/assets/` contains static images and icons.

## Current integration boundaries

- Product, farm, article, and admin dashboard data are local examples, not database records.
- Cart and public login state are held in browser memory and are not persistent.
- Checkout includes Midtrans method-selection and COD UI only. It does not create an order, open a payment gateway, generate a QR code, or process payment; unavailable submissions preserve the cart.
- COD eligibility, carrier prices, and fees are not verified. The development-only COD selector and payment-result previews are simulations and never represent real transactions.
- No Midtrans SDK credentials or Server Key belong in the frontend. A future backend must issue Snap Tokens and provide authoritative order/payment status.
- Admin routes are guarded in the frontend for navigation only. They are not secure without server-side authentication, role checks, and protected API endpoints.
- The farm map uses an external OpenStreetMap embed. Verified farm coordinates and map data are not yet available.
- Forms, uploads, validation, and administrative mutations need server-side validation and API integration before production use.
- Privacy and terms text is displayed without links until approved legal content and routes are provided.

## Main routes

- `/` — home
- `/produk` — product catalog; `/produk/:id` — product detail
- `/kebun` — farm map and information
- `/edukasi` — articles; `/edukasi/:id` — article detail
- `/masuk` and `/daftar` — public authentication forms
- `/keranjang` and `/checkout` — cart and frontend-only checkout
- `/pembayaran/hasil` — payment result placeholder; `?preview=1&status=...` previews are development-only simulations
- `/admin` — admin area, redirected to `/admin/masuk` without a verified admin session

The frontend `BACKEND TODO` comments mark specific integration points for future backend work.
