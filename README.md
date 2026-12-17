# Payment Gateway UI

A payment checkout page built with **React (Vite, plain JavaScript)** and **Zustand**.
No real payments happen: a mock gateway in the frontend randomly answers with
success, failure or a timeout, so the full payment lifecycle can be shown.

**Live demo:** https://YOUR-APP.vercel.app  ← replace after deploying
**Repository:** https://github.com/shashank143-gowda/payment-gateway-ui

All required features are complete.

## Tech stack

- React 19 + Vite
- Zustand for global state (payment status, history)
- Plain CSS (mobile first)
- No backend: the gateway is a frontend mock (allowed by the brief)

## Getting started

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev      # opens http://localhost:5173
npm run build    # production build into dist/
npm test         # run the unit tests once (Vitest)
npm run test:watch  # re-run tests on every save
```

## Tests

Unit tests live in `src/utils/__tests__/` and cover the pure helpers:
card validation (Luhn, expiry, CVV, amount), formatting while typing,
money formatting, history totals per day / week / month, date groups,
search, CSV export and the receipt. Dates are passed in, so the tests give
the same result on any day.

## Deploying to Vercel

1. Push this repository to GitHub (public).
2. Go to https://vercel.com, sign in with GitHub, click **Add New → Project** and import the repo.
3. Vercel detects Vite automatically: build command `npm run build`, output folder `dist`. Click **Deploy**.
4. Copy the `https://….vercel.app` link into the top of this README and into the submission form.

Every new push to `main` redeploys automatically.

## Folder structure

```
src/
  components/   UI pieces (Header, PaymentForm, CardPreview, StatusScreen, ...)
  hooks/        custom hooks (form state, payment flow)
  utils/        pure helpers (formatting, card detection, validation)
  services/     mockGateway.js, the pretend bank
  store/        Zustand store
  types/        constants and JSDoc types (PaymentStatus, CardType, ...)
```

## Why Zustand

The brief allows Redux Toolkit or Zustand. Zustand is a few lines to set up,
needs no Provider, and each store is just a hook, which suits a small app.

## Validation rules

- **Name**: letters, spaces, `.`, `'` and `-`; at least 2 characters.
- **Card number**: spaces added every 4 digits. Visa (starts with 4) and Mastercard (51-55) are 16 digits, Amex (34/37) is 15. Must pass the Luhn checksum.
- **Expiry**: MM/YY, month 01-12, not in the past (valid until the end of the month).
- **CVV**: 3 digits, or 4 for Amex.
- **Amount**: more than 0, up to 2 decimals, with INR or USD.

Errors show per field as you type or when you leave a field. Pay stays disabled until every field is valid.

## Test cards (no real card needed)

No real card is needed and no money is charged. Click a test card button above the form, or type:

| Brand | Number | CVV | Expiry |
|---|---|---|---|
| Visa | 4242 4242 4242 4242 | 123 | any future date |
| Mastercard | 5555 5555 5555 4444 | 123 | any future date |
| Amex | 3782 8224 6310 005 | 1234 | any future date |

## Card preview

A card-shaped preview updates live as you type: number, name and expiry. Its colour changes with the card brand, it flips to the back while the CVV field has focus, and the flip is turned off for users who prefer reduced motion. It is `aria-hidden` because screen readers already read the form itself.

## Payment lifecycle

`Idle -> Processing -> Success | Failed | Timeout`

- `src/services/mockGateway.js` is the pretend bank. `processPayment(payload, signal)` returns a Promise and picks an outcome at random: **success ~60%** (after ~2s), **failed ~25%** (after ~2s, with a reason such as "Insufficient funds"), or a **slow reply ~15%** (answers after 8s).
- `src/services/paymentService.js` cancels the request after **6 seconds** with an `AbortController`, so the slow reply becomes **Timeout**.
- Errors are split into three types: **declined** (the gateway said no), **timeout** and **network** (offline or unexpected error). Users only see friendly sentences from `src/utils/errorMessages.js`, never raw error objects.
- A transaction ID is created once with `crypto.randomUUID()` and sent with the payment.
- Double payments are blocked: Pay is disabled while processing, and the hook ignores a second click.
- While processing, the page warns before refresh or close, and after ~3.5s shows "Still waiting for the bank".
- After each state change, focus moves to the new screen's heading.

## Retry and idempotency

- On **Failed** or **Timeout**, a Retry button appears with the count, e.g. "Attempt 2 of 3".
- At most **3 attempts** per transaction (first try + 2 retries). After the 3rd failure, retry is disabled and a final message is shown.
- Every retry reuses the **same transaction ID** from `crypto.randomUUID()`, so the gateway and the history see one payment, not three.
- "Edit card details" or "Start a new payment" goes back to the form and starts a new transaction with a new ID.

## Transaction history

- Every finished transaction is listed with its ID, amount, status and time, newest first.
- The list is saved in `localStorage` (Zustand `persist` middleware, key `payment-gateway-history`), so it survives a page refresh.
- Retries update the same row because the history is keyed by transaction ID (`upsertTransaction` in `src/utils/history.js`).
- Click a row to open a details dialog: full ID, card, attempts, start and last-updated time, bank reference or failure reason. Escape or Close returns focus to the row.
- **Totals cards** for Today, This week (starts Monday) and This month: number of transactions, how many succeeded with the success rate, and the amount collected from successful payments. INR and USD are totalled separately, never added together.
- **Filter by status**: All / Success / Failed / Timeout chips, each showing its count.
- **Date groups**: the list is split under Today, Yesterday, Earlier this week, Earlier this month, then by month.
- **Copy transaction ID** from the details dialog with one click.
- **Delete** a single transaction from the details dialog, or **Clear history** to remove everything (both ask for confirmation).
- **Search** by amount, card last 4 digits, transaction ID or bank reference.
- **Last 7 days chart**: transactions per day, with a tooltip on hover or keyboard focus.
- **Export CSV** downloads the transactions currently shown (search and filter applied).
- **Download receipt** for successful payments opens the print dialog; choose "Save as PDF" to keep it.

## Dark mode

The moon / sun button in the header switches between light and dark. The first visit follows the system setting; after that your choice is remembered.
- Only the history is saved. A payment that was processing during a refresh is not restored, so the app never gets stuck.

## Accessibility and responsiveness

- Tested at **375px** (phone) and **1280px** (desktop). One column on phones, two from 900px.
- Every input has a visible `<label>`. Errors are linked with `aria-describedby`, marked `aria-invalid`, and read out politely with `aria-live`.
- Focus management: each result screen focuses its heading; going back to the form focuses the first field; the details dialog returns focus to the row that opened it.
- Skip link, visible focus rings, `prefers-reduced-motion` support, larger tap targets on touch screens and Windows high-contrast support.
- The card preview is `aria-hidden` because it repeats the form.
- Offline detection: a banner appears and Pay is disabled while offline; typed details are kept.

## Why not Razorpay or Stripe

The brief does not allow third-party payment SDKs, so payments go to a mock gateway in `src/services/`.

## Assumptions

- Frontend-only mock gateway (allowed by the brief); no card data leaves the browser and nothing is stored except the history summary (last 4 digits only, never the full number or CVV).
- TypeScript is optional, so the project uses JavaScript with JSDoc types for `PaymentPayload` and `Transaction`, and frozen constants for `PaymentStatus` and `CardType` (`src/types/index.js`).
- Accepted cards: Visa, Mastercard and Amex. Other brands show a clear error.
- "3 attempts" means the first try plus 2 retries.
- A slow response that arrives after the 6 second abort is ignored; the user sees Timeout and is told they were not charged.
- `crypto.randomUUID()` needs a secure context (https or localhost), which Vercel provides.

## Possible improvements

- A real backend endpoint (`POST /api/pay`) with server-side idempotency keys.
- Component tests (React Testing Library) for the form and history panel.

## Progress

- [x] Project setup and folder structure
- [x] Payment form with real-time validation
- [x] Live card preview
- [x] Mock gateway and payment lifecycle
- [x] Retry logic (max 3 attempts)
- [x] Transaction history (localStorage)
- [x] Accessibility and responsive polish
- [x] Deployment (Vercel)
