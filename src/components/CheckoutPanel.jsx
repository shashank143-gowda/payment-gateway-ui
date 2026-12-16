// CheckoutPanel: the left column. It owns the form hook so the live card
// preview and the form read the same values.
import { useState } from 'react';
import CardPreview from './CardPreview.jsx';
import PaymentForm from './PaymentForm.jsx';
import TestCardHint from './TestCardHint.jsx';
import { usePaymentForm } from '../hooks/usePaymentForm.js';

export default function CheckoutPanel() {
  const form = usePaymentForm();
  const [message, setMessage] = useState('');

  // Temporary: the real payment call arrives with the mock gateway (commit 4).
  function handleSubmit() {
    setMessage('Form is valid. Payment processing is added in the next step.');
  }

  return (
    <section className="panel panel--checkout" aria-labelledby="pay-heading">
      <h2 id="pay-heading">Make a payment</h2>
      <p className="muted">Secure demo checkout</p>

      <CardPreview
        values={form.values}
        cardType={form.cardType}
        focusedField={form.focusedField}
      />

      <TestCardHint onPick={form.fillTestCard} disabled={false} />

      <PaymentForm form={form} onSubmit={handleSubmit} disabled={false} />
      {message && (
        <p className="form-note" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
