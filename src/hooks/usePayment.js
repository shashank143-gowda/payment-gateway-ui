// usePayment: runs one payment through the lifecycle.
//   idle -> processing -> success | failed | timeout
// On failed/timeout the user can retry, up to MAX_ATTEMPTS (3) in total.
// Every retry reuses the SAME transaction ID (idempotency), so the bank and
// our history can tell it is the same payment, not a new one.
// It keeps business logic out of the components.
import { useCallback, useEffect, useRef } from 'react';
import { usePaymentStore } from '../store/paymentStore.js';
import { sendPayment } from '../services/paymentService.js';
import { buildPayload, createTransactionId } from '../utils/payload.js';
import { detectCardType, onlyDigits } from '../utils/cardUtils.js';
import { ERROR_TYPE, MAX_ATTEMPTS, PAYMENT_STATUS } from '../types/index.js';

export function usePayment() {
  const status = usePaymentStore((s) => s.status);
  const startAttempt = usePaymentStore((s) => s.startAttempt);
  const finishAttempt = usePaymentStore((s) => s.finishAttempt);
  const reset = usePaymentStore((s) => s.reset);
  const attempt = usePaymentStore((s) => s.attempt);

  // Retry is allowed only after a failure/timeout and while attempts remain.
  const isFailure = status === PAYMENT_STATUS.FAILED || status === PAYMENT_STATUS.TIMEOUT;
  const canRetry = isFailure && attempt < MAX_ATTEMPTS;
  const attemptsExhausted = isFailure && attempt >= MAX_ATTEMPTS;

  // Keep the current AbortController so we can cancel on unmount.
  const controllerRef = useRef(null);
  // Extra guard against double clicks (state updates are not instant).
  const inFlightRef = useRef(false);

  const pay = useCallback(
    async (values) => {
      if (inFlightRef.current) return; // already paying: ignore the second click

      // Reuse the ID if this transaction already has one, otherwise make one.
      const { transactionId: existingId, attempt: triesSoFar } = usePaymentStore.getState();
      // Never go past the limit, even if something calls pay() again.
      if (existingId && triesSoFar >= MAX_ATTEMPTS) return;
      inFlightRef.current = true;

      const transactionId = existingId ?? createTransactionId();
      const digits = onlyDigits(values.cardNumber);

      startAttempt({
        transactionId,
        current: {
          amount: Number(values.amount),
          currency: values.currency,
          cardLast4: digits.slice(-4),
          cardType: detectCardType(digits),
        },
      });

      const controller = new AbortController();
      controllerRef.current = controller;

      const outcome = await sendPayment(buildPayload(values, transactionId), controller);
      inFlightRef.current = false;
      controllerRef.current = null;

      if (outcome.cancelled) return; // user left the page; nothing to show

      if (outcome.ok) {
        finishAttempt(PAYMENT_STATUS.SUCCESS, { reference: outcome.reference });
      } else if (outcome.errorType === ERROR_TYPE.TIMEOUT) {
        finishAttempt(PAYMENT_STATUS.TIMEOUT, outcome);
      } else {
        finishAttempt(PAYMENT_STATUS.FAILED, outcome);
      }
    },
    [startAttempt, finishAttempt],
  );

  // Cancel a running request if the component goes away.
  useEffect(() => () => controllerRef.current?.abort('unmount'), []);

  // Warn before closing or refreshing the tab while a payment is processing.
  useEffect(() => {
    if (status !== PAYMENT_STATUS.PROCESSING) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = ''; // needed by some browsers to show the dialog
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  return { status, attempt, canRetry, attemptsExhausted, pay, reset };
}
