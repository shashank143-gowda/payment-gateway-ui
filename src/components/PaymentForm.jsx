// PaymentForm: only the markup of the form.
// All logic (formatting, validation) comes from the usePaymentForm hook,
// which the parent passes in as `form`.
import FormField from './FormField.jsx';
import CardTypeBadge from './CardTypeBadge.jsx';
import { CURRENCIES } from '../types/index.js';
import { getCvvLength } from '../utils/cardUtils.js';
import { formatMoney } from '../utils/formatMoney.js';

export default function PaymentForm({ form, onSubmit, disabled, offline }) {
  const { values, cardType, isValid, visibleError, handleChange, handleFocus, handleBlur } = form;

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    if (!isValid || disabled || offline) return; // guard against double submission
    onSubmit(values);
  }

  // Props every input shares.
  const common = { onChange: handleChange, onFocus: handleFocus, onBlur: handleBlur, disabled };

  return (
    <form className="payment-form" onSubmit={handleSubmit} noValidate>
      <FormField
        id="cardholderName"
        name="cardholderName"
        label="Cardholder name"
        autoComplete="cc-name"
        placeholder="As printed on the card"
        value={values.cardholderName}
        error={visibleError('cardholderName')}
        {...common}
      />

      <FormField
        id="cardNumber"
        name="cardNumber"
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="4242 4242 4242 4242"
        value={values.cardNumber}
        error={visibleError('cardNumber')}
        {...common}
      >
        <CardTypeBadge cardType={cardType} />
      </FormField>

      <div className="form-row">
        <FormField
          id="expiry"
          name="expiry"
          label="Expiry (MM/YY)"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={values.expiry}
          error={visibleError('expiry')}
          {...common}
        />
        <FormField
          id="cvv"
          name="cvv"
          label="CVV"
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={'•'.repeat(getCvvLength(cardType))}
          value={values.cvv}
          error={visibleError('cvv')}
          {...common}
        />
      </div>

      <div className="form-row form-row--amount">
        <FormField
          id="amount"
          name="amount"
          label="Amount"
          inputMode="decimal"
          placeholder="0.00"
          value={values.amount}
          error={visibleError('amount')}
          {...common}
        />
        <div className="field">
          <label htmlFor="currency" className="field__label">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            className="field__input"
            value={values.currency}
            {...common}
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="btn btn--primary"
        disabled={!isValid || disabled || offline}
        aria-describedby="pay-note"
      >
        <span aria-hidden="true">🔒</span> Pay{' '}
        {values.amount ? formatMoney(values.amount, values.currency) : ''}
      </button>
      <p id="pay-note" className="form-note">
        {offline
          ? 'You are offline. Reconnect to pay.'
          : isValid
            ? 'Demo payment. No real money will be charged.'
            : 'Fill in all fields correctly to enable Pay.'}
      </p>
    </form>
  );
}
