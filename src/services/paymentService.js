// paymentService: wraps the gateway call with a 6 second timeout and turns
// every possible problem into a simple, predictable result object.
// The UI never sees raw errors, only { ok, errorType, message }.
import { processPayment } from './mockGateway.js';
import { ERROR_TYPE, REQUEST_TIMEOUT_MS } from '../types/index.js';
import { friendlyMessage } from '../utils/errorMessages.js';

/**
 * Send one payment attempt.
 * @param {import('../types/index.js').PaymentPayload} payload
 * @param {AbortController} controller  created by the caller so it can cancel too
 */
export async function sendPayment(payload, controller) {
  // No internet at all: don't even try (network error, not a bank decline).
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, errorType: ERROR_TYPE.NETWORK, message: friendlyMessage(ERROR_TYPE.NETWORK) };
  }

  // Give up after 6 seconds: abort() makes the gateway reject with AbortError.
  const timeoutId = setTimeout(() => controller.abort('timeout'), REQUEST_TIMEOUT_MS);

  try {
    const response = await processPayment(payload, controller.signal);

    if (response.status === 'success') {
      return { ok: true, reference: response.reference };
    }
    // The gateway answered, but said no: an API-returned failure.
    return {
      ok: false,
      errorType: ERROR_TYPE.DECLINED,
      message: friendlyMessage(ERROR_TYPE.DECLINED, response.reason),
    };
  } catch (error) {
    // AbortError = we cancelled it. Was it our timeout, or did the user leave?
    if (error?.name === 'AbortError') {
      const reason = controller.signal.reason;
      return {
        ok: false,
        errorType: ERROR_TYPE.TIMEOUT,
        cancelled: reason !== 'timeout',
        message: friendlyMessage(ERROR_TYPE.TIMEOUT),
      };
    }
    // Anything else = network / unexpected problem. Log it for developers,
    // show a friendly sentence to the user.
    console.error('Payment request failed:', error);
    return { ok: false, errorType: ERROR_TYPE.NETWORK, message: friendlyMessage(ERROR_TYPE.NETWORK) };
  } finally {
    clearTimeout(timeoutId);
  }
}
