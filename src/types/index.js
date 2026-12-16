// "Types" for a plain JavaScript project.
// We keep every fixed value (payment states, card types, currencies) in one place
// so the rest of the app never uses raw strings like 'success' by hand.
// The JSDoc comments describe the shape of our main data objects.

/** The five payment lifecycle states required by the brief. */
export const PAYMENT_STATUS = Object.freeze({
  IDLE: 'idle',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'failed',
  TIMEOUT: 'timeout',
});

/** Card brands we can detect from the first digits of the card number. */
export const CARD_TYPE = Object.freeze({
  VISA: 'visa',
  MASTERCARD: 'mastercard',
  AMEX: 'amex',
  UNKNOWN: 'unknown',
});

/** Currencies offered in the amount selector. */
export const CURRENCIES = Object.freeze(['INR', 'USD']);

/** Kinds of error, so the UI can explain a bank decline differently from a lost connection. */
export const ERROR_TYPE = Object.freeze({
  DECLINED: 'declined', // the gateway answered "no" (e.g. insufficient funds)
  TIMEOUT: 'timeout', // no answer within 6 seconds
  NETWORK: 'network', // could not reach the gateway at all
});

/** The frontend gives up waiting after this many milliseconds. */
export const REQUEST_TIMEOUT_MS = 6000;

/** Maximum attempts (first try + retries) for one transaction. */
export const MAX_ATTEMPTS = 3;

/**
 * @typedef {Object} PaymentPayload  What we send to the gateway.
 * @property {string} transactionId  crypto.randomUUID(), same on every retry
 * @property {string} cardholderName
 * @property {string} cardNumber     digits only, no spaces
 * @property {string} expiry         "MM/YY"
 * @property {string} cvv
 * @property {number} amount
 * @property {'INR'|'USD'} currency
 */

/**
 * @typedef {Object} Transaction  One row in the history list.
 * @property {string} id
 * @property {number} amount
 * @property {'INR'|'USD'} currency
 * @property {string} status         one of PAYMENT_STATUS
 * @property {number} attempts       1 to MAX_ATTEMPTS
 * @property {string} cardLast4
 * @property {string} cardType       one of CARD_TYPE
 * @property {string} createdAt      ISO date of the first attempt
 * @property {string} timestamp      ISO date of the latest attempt
 * @property {string|null} reference      bank reference on success
 * @property {string|null} failureReason  friendly message on failure
 */
