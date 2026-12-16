// Global state with Zustand.
// Why Zustand: it is tiny, needs no Provider or boilerplate, and a store is
// just a hook. Redux Toolkit would also work, but is heavier for an app this size.
//
// The store holds the payment lifecycle (idle -> processing -> success/failed/timeout)
// and the details of the current transaction. A retry calls startAttempt again:
// the transaction ID stays the same and only the attempt count goes up.
import { create } from 'zustand';
import { PAYMENT_STATUS } from '../types/index.js';

const initialState = {
  status: PAYMENT_STATUS.IDLE,
  transactionId: null, // created once per payment with crypto.randomUUID()
  attempt: 0, // how many times we have tried this transaction
  current: null, // { amount, currency, cardLast4, cardType } shown on result screens
  result: null, // { reference } on success, { errorType, message } on failure
};

export const usePaymentStore = create((set) => ({
  ...initialState,

  /** Start an attempt: create the transaction ID only on the first attempt. */
  startAttempt: ({ transactionId, current }) =>
    set((state) => ({
      status: PAYMENT_STATUS.PROCESSING,
      transactionId: state.transactionId ?? transactionId,
      current: current ?? state.current,
      attempt: state.attempt + 1,
      result: null,
    })),

  /** Save how the attempt ended. */
  finishAttempt: (status, result) => set({ status, result }),

  /** Go back to an empty form for a brand new payment. */
  reset: () => set(initialState),
}));
