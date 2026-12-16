# Payment Gateway UI

A payment checkout page built with **React (Vite, plain JavaScript)** and **Zustand**.
No real payments happen: a mock gateway in the frontend randomly answers with
success, failure or a timeout, so the full payment lifecycle can be shown.

> Status: work in progress. This file is updated with each commit.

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
```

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

## Assumptions

- Frontend-only mock gateway; no real card data leaves the browser.
- TypeScript is optional, so the project uses JavaScript with JSDoc types.

## Progress

- [x] Project setup and folder structure
- [ ] Payment form with real-time validation
- [ ] Live card preview
- [ ] Mock gateway and payment lifecycle
- [ ] Retry logic (max 3 attempts)
- [ ] Transaction history (localStorage)
- [ ] Accessibility and responsive polish
- [ ] Deployment (Vercel)
