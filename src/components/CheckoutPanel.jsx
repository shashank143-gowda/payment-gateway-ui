// CheckoutPanel: the left column. It owns the form hook so that sibling
// components (the live card preview, added next commit) can read the same values.
import { useState } from 'react';
import PaymentForm from './PaymentForm.jsx';
import { usePaymentForm } from '../hooks/usePaymentForm.js';

export default function CheckoutPanel() {
  const form = usePaymentForm();
  const [message, setMessage] = useState('');

  // Temporary: the real payment call arrives with the mock gateway (commit 4).
  function handleSubmit() {
    setMessage('Form is valid. Payment processing is added in a later step.');
  }

  return (
    <section className="panel" aria-labelledby="pay-heading">
      <h2 id="pay-heading">Make a payment</h2>
      <PaymentForm form={form} onSubmit={handleSubmit} disabled={false} />
      {message && (
        <p className="form-note" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
