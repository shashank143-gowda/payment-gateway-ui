// Card helpers: pure functions, no React. Easy to test and reuse.
import { CARD_TYPE } from '../types/index.js';

/** Remove everything that is not a digit: "4242 42ab" -> "424242" */
export function onlyDigits(value) {
  return value.replace(/\D/g, '');
}

/**
 * Detect the card brand from the first digits.
 * Visa starts with 4, Mastercard with 51-55, Amex with 34 or 37.
 */
export function detectCardType(cardNumber) {
  const digits = onlyDigits(cardNumber);
  if (/^4/.test(digits)) return CARD_TYPE.VISA;
  if (/^5[1-5]/.test(digits)) return CARD_TYPE.MASTERCARD;
  if (/^3[47]/.test(digits)) return CARD_TYPE.AMEX;
  return CARD_TYPE.UNKNOWN;
}

/** How many digits a full card number has for each brand. */
export function getCardLength(cardType) {
  return cardType === CARD_TYPE.AMEX ? 15 : 16;
}

/** How many digits the CVV has: 4 for Amex, 3 for the others. */
export function getCvvLength(cardType) {
  return cardType === CARD_TYPE.AMEX ? 4 : 3;
}

/**
 * Add a space after every 4 digits while the user types.
 * "4242424242424242" -> "4242 4242 4242 4242"
 * Extra digits beyond the card's length are cut off.
 */
export function formatCardNumber(value) {
  const cardType = detectCardType(value);
  const digits = onlyDigits(value).slice(0, getCardLength(cardType));
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * Format the expiry as MM/YY while the user types.
 * "1" -> "1", "12" -> "12", "1228" -> "12/28"
 */
export function formatExpiry(value) {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** Keep only digits, up to the CVV length for this card type. */
export function formatCvv(value, cardType) {
  return onlyDigits(value).slice(0, getCvvLength(cardType));
}

/** Allow digits and one decimal point with at most 2 decimals: "1200.50" */
export function formatAmount(value) {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join('').slice(0, 2)}`;
}

/** Display names for the badge. */
export const CARD_LABELS = {
  [CARD_TYPE.VISA]: 'Visa',
  [CARD_TYPE.MASTERCARD]: 'Mastercard',
  [CARD_TYPE.AMEX]: 'Amex',
  [CARD_TYPE.UNKNOWN]: 'Card',
};
