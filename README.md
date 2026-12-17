# Payment Gateway UI

A payment checkout page built with **React + Vite** (plain JavaScript) and **Zustand**.
No real money is charged: a mock gateway randomly returns success, failure or a timeout,
so the full payment flow can be tried.

- **Live demo:** https://payment-gateway-ui-rust.vercel.app/
- **Repository:** https://github.com/shashank143-gowda/payment-gateway-ui

## Screenshots

**Checkout with live card preview and transaction history**

![Checkout page with live Amex card preview, payment form, totals cards, last 7 days chart and transaction history](docs/screenshots/checkout.png)

| Payment failed (retry with attempt count) | Payment successful (with receipt) |
|---|---|
| ![Payment failed screen showing "Insufficient funds", Attempt 1 of 3 and a Retry button](docs/screenshots/payment-failed.png) | ![Payment successful screen showing bank reference, "Succeeded on attempt 2 of 3" and a Download receipt button](docs/screenshots/payment-success.png) |

**Dark mode** (with field validation and the history filtered to failed payments)

![Dark mode showing a field error, totals cards, chart and history filtered by Failed, grouped into Today and Yesterday](docs/screenshots/dark-mode.png)

## Run it locally

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build into dist/
npm test        # unit tests (Vitest)
```

## Test cards

Click a test card button above the form, or type one of these. Use any future expiry date.

| Brand | Number | CVV |
|---|---|---|
| Visa | 4242 4242 4242 4242 | 123 |
| Mastercard | 5555 5555 5555 4444 | 123 |
| Amex | 3782 8224 6310 005 | 1234 |

## Assignment requirements (all done)

- [x] **Payment form**: name, card number, expiry (MM/YY), CVV and amount. Errors show per field while typing or on blur; Pay stays disabled until the whole form is valid.
- [x] **Card handling**: spaces every 4 digits, Visa / Mastercard / Amex badge, past expiry rejected, CVV 3 digits (4 for Amex), INR and USD currency selector.
- [x] **Card preview**: live card showing number, name and expiry.
- [x] **Payment lifecycle**: Idle → Processing (~2s) → Success / Failed / Timeout, each with its own screen.
- [x] **Mock gateway** (`src/services/mockGateway.js`): takes a payload and an `AbortSignal`, returns a Promise. ~60% success, ~25% failed with a reason (e.g. "Insufficient funds"), ~15% slow reply after 8s.
- [x] **Timeout**: the request is cancelled after 6 seconds with `AbortController`.
- [x] **Retry**: on Failed or Timeout, with "Attempt 2 of 3". Maximum 3 attempts, then retry is disabled and a final message is shown.
- [x] **Idempotency**: one transaction ID from `crypto.randomUUID()` before the first attempt, reused on every retry, so history has no duplicates.
- [x] **Transaction history**: ID, amount, status and time; saved in `localStorage` so it survives a refresh; click a row to see full details.
- [x] **State management**: Zustand store for the payment status, current transaction, history and selected history item.
- [x] **Error handling**: gateway declines, timeouts and network errors are handled separately, and only friendly messages are shown.
- [x] **Responsive and accessible**: works at 375px and 1280px, visible labels, errors linked with `aria-describedby`, focus moves to each result screen's heading.
- [x] **Payment UX**: double submit blocked, "Still waiting for the bank" hint on slow replies, warning before closing the page mid-payment.
- [x] **Deployed** on Vercel.

## Extra features (beyond the brief)

**Payment form**
- Luhn checksum check on card numbers, which catches most typing mistakes.
- One-click test card buttons.
- Card preview changes colour per brand and flips to the back while typing the CVV.
- Offline banner: Pay is disabled while offline, and typed details are kept.

**Transaction history**
- Totals for **Today / This week / This month**: number of transactions, success rate and amount collected (INR and USD kept separate).
- **Last 7 days** bar chart with a tooltip for each day.
- **Search** by amount, card last 4 digits, transaction ID or bank reference.
- **Filter** by status (All / Success / Failed / Timeout) with counts.
- List grouped by date: Today, Yesterday, Earlier this week, and so on.
- **Export CSV** of the transactions shown.
- **Download receipt** (print or save as PDF) for successful payments.
- Copy transaction ID, delete a single transaction, or clear the whole history.

**General**
- **Dark mode** toggle (follows the system setting until you choose).
- Accessibility extras: skip link, reduced-motion support, Windows high-contrast support, keyboard-friendly dialog and chart.
- **32 unit tests** (Vitest) for validation, formatting, history totals, search, CSV and receipt.

## Folder structure

```
src/
  components/   UI pieces (PaymentForm, CardPreview, StatusScreen, TransactionHistory, ...)
  hooks/        custom hooks (form state, payment flow, theme, online status)
  utils/        pure helpers (validation, formatting, history, CSV, receipt) + tests
  services/     mockGateway.js and paymentService.js (6s timeout)
  store/        Zustand store
  types/        constants and JSDoc types (PaymentStatus, CardType, Transaction, ...)
```

## Why Zustand

Zustand needs very little setup, no Provider, and each store is just a hook, which suits
an app of this size. Its `persist` middleware also saves the history to `localStorage`
with one line.

## Assumptions

- The gateway is a frontend mock, as the brief allows. Card details never leave the browser; history stores only the last 4 digits, never the full number or CVV.
- JavaScript with JSDoc types instead of TypeScript (TypeScript is optional in the brief).
- "3 attempts" means the first try plus 2 retries.
- A reply that arrives after the 6-second timeout is ignored; the user sees Timeout and is told they were not charged.
- A payment that was processing during a page refresh is not restored, so the app never gets stuck on "Processing".
