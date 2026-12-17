import { describe, expect, it } from 'vitest';
import {
  detectCardType,
  formatAmount,
  formatCardNumber,
  formatCvv,
  formatExpiry,
} from '../cardUtils.js';
import { formatMoney } from '../formatMoney.js';
import { CARD_TYPE } from '../../types/index.js';

describe('detectCardType', () => {
  it('detects the brand from the first digits', () => {
    expect(detectCardType('4242')).toBe(CARD_TYPE.VISA);
    expect(detectCardType('5105')).toBe(CARD_TYPE.MASTERCARD);
    expect(detectCardType('5555')).toBe(CARD_TYPE.MASTERCARD);
    expect(detectCardType('3400')).toBe(CARD_TYPE.AMEX);
    expect(detectCardType('3700')).toBe(CARD_TYPE.AMEX);
    expect(detectCardType('5600')).toBe(CARD_TYPE.UNKNOWN);
    expect(detectCardType('')).toBe(CARD_TYPE.UNKNOWN);
  });
});

describe('formatting while typing', () => {
  it('groups card digits by 4 and cuts extra digits', () => {
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 8224 6310 005');
    expect(formatCardNumber('42a42')).toBe('4242');
  });

  it('formats expiry as MM/YY', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('12')).toBe('12');
    expect(formatExpiry('1228')).toBe('12/28');
    expect(formatExpiry('12/289')).toBe('12/28');
  });

  it('limits CVV to the card length', () => {
    expect(formatCvv('12345', CARD_TYPE.VISA)).toBe('123');
    expect(formatCvv('12345', CARD_TYPE.AMEX)).toBe('1234');
  });

  it('allows one decimal point and 2 decimals in amounts', () => {
    expect(formatAmount('1200.567')).toBe('1200.56');
    expect(formatAmount('12a0')).toBe('120');
    expect(formatAmount('1.2.3')).toBe('1.23');
  });
});

describe('formatMoney', () => {
  it('uses the right symbol and grouping', () => {
    expect(formatMoney('1250.5', 'INR')).toBe('₹1,250.50');
    expect(formatMoney(20, 'USD')).toBe('$20.00');
    expect(formatMoney('abc', 'USD')).toBe('');
  });
});
