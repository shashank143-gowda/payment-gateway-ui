// mockGateway: a pretend bank. NO real payment happens here.
//
// processPayment(payload, signal) returns a Promise, like a real API call:
//   ~60%  -> after ~2s resolves { status: 'success', ... }
//   ~25%  -> after ~2s resolves { status: 'failed', reason: 'Insufficient funds' }
//   ~15%  -> answers only after 8s (too slow). The frontend aborts at 6s,
//            so the user sees "Timeout".
// The AbortSignal lets the caller cancel the request; we then reject with an
// "AbortError", exactly like fetch() does.

const PROCESSING_DELAY_MS = 2000;
const SLOW_RESPONSE_DELAY_MS = 8000;

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by issuing bank',
  'Transaction limit exceeded',
  'Incorrect card details',
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Decide the outcome. Kept separate so it is easy to read and change. */
function decideOutcome() {
  const roll = Math.random(); // number between 0 and 1
  if (roll < 0.6) return 'success';
  if (roll < 0.85) return 'failed';
  return 'slow';
}

/** Build a "bank reference" like PG-7K2M9QX4 for the success screen. */
function makeReference() {
  return `PG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

/**
 * @param {import('../types/index.js').PaymentPayload} payload
 * @param {AbortSignal} signal
 * @returns {Promise<{status: 'success'|'failed', transactionId: string, reference?: string, reason?: string}>}
 */
export function processPayment(payload, signal) {
  return new Promise((resolve, reject) => {
    // Already cancelled before we even started.
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const outcome = decideOutcome();
    const delay = outcome === 'slow' ? SLOW_RESPONSE_DELAY_MS : PROCESSING_DELAY_MS;

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      if (outcome === 'failed') {
        resolve({
          status: 'failed',
          transactionId: payload.transactionId,
          reason: pickRandom(FAILURE_REASONS),
        });
      } else {
        // 'success', or a 'slow' success that arrives too late (8s)
        resolve({
          status: 'success',
          transactionId: payload.transactionId,
          reference: makeReference(),
        });
      }
    }, delay);

    // If the caller aborts (our 6s timeout), stop the timer and reject.
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
