// CheckoutPanel: the left column.
// - Idle: card preview + test cards + form
// - Processing / Success / Failed / Timeout: the matching StatusScreen
import { useEffect, useRef } from 'react';
import CardPreview from './CardPreview.jsx';
import PaymentForm from './PaymentForm.jsx';
import TestCardHint from './TestCardHint.jsx';
import StatusScreen from './StatusScreen.jsx';
import { usePaymentForm } from '../hooks/usePaymentForm.js';
import { usePayment } from '../hooks/usePayment.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { usePaymentStore } from '../store/paymentStore.js';
import { PAYMENT_STATUS } from '../types/index.js';

export default function CheckoutPanel() {
  const form = usePaymentForm();
  const { status, attempt, canRetry, attemptsExhausted, pay, reset } = usePayment();
  const current = usePaymentStore((s) => s.current);
  const transactionId = usePaymentStore((s) => s.transactionId);
  const result = usePaymentStore((s) => s.result);

  const online = useOnlineStatus();
  const isIdle = status === PAYMENT_STATUS.IDLE;

  // Focus management: when the user comes BACK to the form from a result
  // screen, put focus on the first field so they keep their place.
  const wasIdle = useRef(true);
  useEffect(() => {
    if (isIdle && !wasIdle.current) document.getElementById('cardholderName')?.focus();
    wasIdle.current = isIdle;
  }, [isIdle]);

  // Retry with the same details. usePayment keeps the same transaction ID.
  function handleRetry() {
    pay(form.values);
  }

  // After success, clear the form for the next payment.
  // After a failure, keep what the user typed so they don't retype it.
  // Going back to the form starts a NEW transaction (new ID, attempts back to 0).
  function handleDone() {
    if (status === PAYMENT_STATUS.SUCCESS) form.resetForm();
    reset();
  }

  return (
    <section className="panel panel--checkout" aria-labelledby="pay-heading">
      <h2 id="pay-heading" className={isIdle ? '' : 'visually-hidden'}>
        Make a payment
      </h2>

      {isIdle ? (
        <>
          <p className="muted">Secure demo checkout</p>
          <CardPreview
            values={form.values}
            cardType={form.cardType}
            focusedField={form.focusedField}
          />
          <TestCardHint onPick={form.fillTestCard} disabled={!isIdle} />
          {!online && (
            <p className="offline" role="alert">
              You are offline. Check your connection; your details are kept.
            </p>
          )}
          <PaymentForm form={form} onSubmit={pay} disabled={!isIdle} offline={!online} />
        </>
      ) : (
        <StatusScreen
          status={status}
          current={current}
          transactionId={transactionId}
          result={result}
          attempt={attempt}
          canRetry={canRetry}
          attemptsExhausted={attemptsExhausted}
          onRetry={handleRetry}
          onDone={handleDone}
        />
      )}
    </section>
  );
}
