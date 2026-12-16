// usePaymentForm: all the form logic in one hook, so the JSX stays simple.
// - keeps field values in useState (local state is fine for form fields)
// - formats input as the user types (spaces in card number, MM/YY, ...)
// - validates in real time and remembers which fields were "touched"
//   so we don't show errors on fields the user hasn't reached yet
import { useMemo, useState } from 'react';
import {
  detectCardType,
  formatAmount,
  formatCardNumber,
  formatCvv,
  formatExpiry,
} from '../utils/cardUtils.js';
import { isFormValid, validateForm } from '../utils/validation.js';

const INITIAL_VALUES = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export function usePaymentForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  // Which field has focus right now (the card preview flips over for CVV).
  const [focusedField, setFocusedField] = useState('');

  const cardType = detectCardType(values.cardNumber);

  // Recalculate errors only when the values change.
  const errors = useMemo(() => validateForm(values), [values]);
  const isValid = isFormValid(errors);

  /** Format the raw input for each field before saving it. */
  function formatValue(name, raw) {
    switch (name) {
      case 'cardNumber':
        return formatCardNumber(raw);
      case 'expiry':
        return formatExpiry(raw);
      case 'cvv':
        return formatCvv(raw, cardType);
      case 'amount':
        return formatAmount(raw);
      default:
        return raw;
    }
  }

  /** onChange handler shared by every input. */
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => {
      const next = { ...prev, [name]: formatValue(name, value) };
      // If the card brand changes (e.g. Amex -> Visa), trim the CVV to fit.
      if (name === 'cardNumber') {
        next.cvv = formatCvv(prev.cvv, detectCardType(next.cardNumber));
      }
      return next;
    });
    // Show errors while typing once the user has started on a field.
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  /** onFocus: remember the active field. */
  function handleFocus(event) {
    setFocusedField(event.target.name);
  }

  /** onBlur: also mark the field touched when the user tabs past it. */
  function handleBlur(event) {
    const { name } = event.target;
    setFocusedField('');
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  /**
   * Fill the form with a test card (no real card needed for the demo).
   * Name, expiry and amount are kept if the user already typed them.
   */
  function fillTestCard(card) {
    setValues((prev) => ({
      ...prev,
      cardNumber: formatCardNumber(card.number),
      cvv: card.cvv,
      cardholderName: prev.cardholderName || 'Test User',
      expiry: prev.expiry || card.expiry,
      amount: prev.amount || '499',
    }));
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiry: true,
      cvv: true,
      amount: true,
    });
  }

  /** Error to SHOW for a field: only if the user has touched it. */
  function visibleError(name) {
    return touched[name] ? errors[name] : '';
  }

  function resetForm() {
    setValues(INITIAL_VALUES);
    setTouched({});
  }

  return {
    values,
    cardType,
    isValid,
    focusedField,
    visibleError,
    handleChange,
    handleFocus,
    handleBlur,
    fillTestCard,
    resetForm,
  };
}
