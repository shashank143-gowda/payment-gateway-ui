// Helpers that turn form values into what the card preview shows.
// Kept out of the JSX so the component only renders.
import { CARD_TYPE } from '../types/index.js';
import { getCardLength, onlyDigits } from './cardUtils.js';

/**
 * Card number for the preview: typed digits plus "•" for the rest,
 * grouped like a real card. Amex is grouped 4-6-5, the others 4-4-4-4.
 */
export function previewCardNumber(cardNumber, cardType) {
  const length = getCardLength(cardType);
  const digits = onlyDigits(cardNumber).padEnd(length, '•').slice(0, length);
  const groups = cardType === CARD_TYPE.AMEX ? [4, 6, 5] : [4, 4, 4, 4];
  let start = 0;
  return groups
    .map((size) => {
      const part = digits.slice(start, start + size);
      start += size;
      return part;
    })
    .join(' ');
}

export function previewName(name) {
  return name.trim() ? name.trim().toUpperCase() : 'YOUR NAME';
}

export function previewExpiry(expiry) {
  return expiry || 'MM/YY';
}

/** CVV shown as dots on the back of the card. */
export function previewCvv(cvv) {
  return cvv ? '•'.repeat(cvv.length) : '•••';
}
