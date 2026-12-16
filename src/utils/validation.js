// Validation rules. Each function returns an error message (string)
// or an empty string when the value is valid.
import { CURRENCIES, CARD_TYPE } from '../types/index.js';
import { onlyDigits, detectCardType, getCardLength, getCvvLength } from './cardUtils.js';

/**
 * Luhn check: the standard checksum every real card number passes.
 * It catches most typing mistakes (e.g. one wrong digit).
 */
export function passesLuhn(digits) {
  let sum = 0;
  let double = false;
  // Walk from the last digit to the first, doubling every second digit.
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function validateName(name) {
  const value = name.trim();
  if (!value) return 'Enter the name on the card.';
  if (value.length < 2) return 'Name is too short.';
  if (!/^[a-zA-Z .'-]+$/.test(value)) return 'Use letters only.';
  return '';
}

export function validateCardNumber(cardNumber) {
  const digits = onlyDigits(cardNumber);
  const cardType = detectCardType(digits);
  if (!digits) return 'Enter your card number.';
  if (cardType === CARD_TYPE.UNKNOWN) return 'We accept Visa, Mastercard and Amex only.';
  if (digits.length < getCardLength(cardType)) {
    return `Card number must be ${getCardLength(cardType)} digits.`;
  }
  if (!passesLuhn(digits)) return 'This card number is not valid.';
  return '';
}

/**
 * Expiry must be MM/YY, a real month, and not in the past.
 * A card is valid until the END of its expiry month.
 * `today` can be passed in for testing; it defaults to now.
 */
export function validateExpiry(expiry, today = new Date()) {
  if (!expiry) return 'Enter the expiry date.';
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) return 'Use the format MM/YY.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return 'Month must be 01 to 12.';

  const thisYear = today.getFullYear();
  const thisMonth = today.getMonth() + 1; // getMonth() is 0-based
  if (year < thisYear || (year === thisYear && month < thisMonth)) {
    return 'This card has expired.';
  }
  return '';
}

export function validateCvv(cvv, cardType) {
  const needed = getCvvLength(cardType);
  if (!cvv) return 'Enter the CVV.';
  if (cvv.length !== needed) return `CVV must be ${needed} digits.`;
  return '';
}

export function validateAmount(amount) {
  if (!amount) return 'Enter an amount.';
  const value = Number(amount);
  if (Number.isNaN(value) || value <= 0) return 'Amount must be more than 0.';
  if (value > 1000000) return 'Amount is too large.';
  return '';
}

export function validateCurrency(currency) {
  return CURRENCIES.includes(currency) ? '' : 'Choose a currency.';
}

/** Run every rule and return an object of errors, one per field. */
export function validateForm(values) {
  const cardType = detectCardType(values.cardNumber);
  return {
    cardholderName: validateName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, cardType),
    amount: validateAmount(values.amount),
    currency: validateCurrency(values.currency),
  };
}

/** True when no field has an error. */
export function isFormValid(errors) {
  return Object.values(errors).every((message) => message === '');
}
