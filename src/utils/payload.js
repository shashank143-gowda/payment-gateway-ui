// Build the object we send to the gateway from the form values.
import { onlyDigits } from './cardUtils.js';

/** @returns {import('../types/index.js').PaymentPayload} */
export function buildPayload(values, transactionId) {
  return {
    transactionId,
    cardholderName: values.cardholderName.trim(),
    cardNumber: onlyDigits(values.cardNumber),
    expiry: values.expiry,
    cvv: values.cvv,
    amount: Number(values.amount),
    currency: values.currency,
  };
}

/** Make a new unique transaction ID (idempotency key). */
export function createTransactionId() {
  // crypto.randomUUID() is built into modern browsers (needs https or localhost).
  return crypto.randomUUID();
}
