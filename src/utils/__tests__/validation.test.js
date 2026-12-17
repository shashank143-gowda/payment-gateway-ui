import { describe, expect, it } from 'vitest';
import {
  isFormValid,
  passesLuhn,
  validateAmount,
  validateCardNumber,
  validateCvv,
  validateCurrency,
  validateExpiry,
  validateName,
} from '../validation.js';
import { CARD_TYPE } from '../../types/index.js';

describe('passesLuhn', () => {
  it('accepts the test card numbers', () => {
    expect(passesLuhn('4242424242424242')).toBe(true);
    expect(passesLuhn('5555555555554444')).toBe(true);
    expect(passesLuhn('378282246310005')).toBe(true);
  });

  it('rejects a number with one wrong digit', () => {
    expect(passesLuhn('4242424242424241')).toBe(false);
  });
});

describe('validateName', () => {
  it('accepts normal names', () => {
    expect(validateName('Asha Rao')).toBe('');
    expect(validateName("O'Brien-Smith Jr.")).toBe('');
  });

  it('rejects empty, too short and non-letter names', () => {
    expect(validateName('   ')).toBe('Enter the name on the card.');
    expect(validateName('A')).toBe('Name is too short.');
    expect(validateName('R2D2')).toBe('Use letters only.');
  });
});

describe('validateCardNumber', () => {
  it('accepts valid Visa, Mastercard and Amex numbers (with spaces)', () => {
    expect(validateCardNumber('4242 4242 4242 4242')).toBe('');
    expect(validateCardNumber('5555 5555 5555 4444')).toBe('');
    expect(validateCardNumber('3782 8224 6310 005')).toBe('');
  });

  it('explains what is wrong', () => {
    expect(validateCardNumber('')).toBe('Enter your card number.');
    expect(validateCardNumber('6011 1111 1111 1117')).toBe(
      'We accept Visa, Mastercard and Amex only.',
    );
    expect(validateCardNumber('4242 4242')).toBe('Card number must be 16 digits.');
    expect(validateCardNumber('3782 8224')).toBe('Card number must be 15 digits.');
    expect(validateCardNumber('4242 4242 4242 4241')).toBe('This card number is not valid.');
  });
});

describe('validateExpiry', () => {
  const today = new Date(2026, 11, 17); // 17 Dec 2026

  it('accepts this month and future dates', () => {
    expect(validateExpiry('12/26', today)).toBe(''); // valid until end of month
    expect(validateExpiry('01/27', today)).toBe('');
  });

  it('rejects bad formats, months and past dates', () => {
    expect(validateExpiry('', today)).toBe('Enter the expiry date.');
    expect(validateExpiry('1226', today)).toBe('Use the format MM/YY.');
    expect(validateExpiry('13/27', today)).toBe('Month must be 01 to 12.');
    expect(validateExpiry('00/27', today)).toBe('Month must be 01 to 12.');
    expect(validateExpiry('11/26', today)).toBe('This card has expired.');
    expect(validateExpiry('12/25', today)).toBe('This card has expired.');
  });
});

describe('validateCvv', () => {
  it('needs 3 digits, or 4 for Amex', () => {
    expect(validateCvv('123', CARD_TYPE.VISA)).toBe('');
    expect(validateCvv('1234', CARD_TYPE.AMEX)).toBe('');
    expect(validateCvv('12', CARD_TYPE.VISA)).toBe('CVV must be 3 digits.');
    expect(validateCvv('123', CARD_TYPE.AMEX)).toBe('CVV must be 4 digits.');
    expect(validateCvv('', CARD_TYPE.VISA)).toBe('Enter the CVV.');
  });
});

describe('validateAmount and validateCurrency', () => {
  it('checks the amount range', () => {
    expect(validateAmount('1250.50')).toBe('');
    expect(validateAmount('')).toBe('Enter an amount.');
    expect(validateAmount('0')).toBe('Amount must be more than 0.');
    expect(validateAmount('1000001')).toBe('Amount is too large.');
  });

  it('only allows INR and USD', () => {
    expect(validateCurrency('INR')).toBe('');
    expect(validateCurrency('USD')).toBe('');
    expect(validateCurrency('EUR')).toBe('Choose a currency.');
  });
});

describe('isFormValid', () => {
  it('is true only when every message is empty', () => {
    expect(isFormValid({ a: '', b: '' })).toBe(true);
    expect(isFormValid({ a: '', b: 'Enter the CVV.' })).toBe(false);
  });
});
