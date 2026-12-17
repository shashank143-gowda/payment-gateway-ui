// Global state with Zustand.
// Why Zustand: it is tiny, needs no Provider or boilerplate, and a store is
// just a hook. Redux Toolkit would also work, but is heavier for an app this size.
//
// The store holds:
//  - the payment lifecycle (idle -> processing -> success/failed/timeout)
//  - the current transaction (ID, attempt count, details, result)
//  - the transaction history, saved to localStorage with the `persist` middleware
//  - which history item is open in the details view (shared UI state)
// A retry calls startAttempt again: the transaction ID stays the same and only
// the attempt count goes up, so history keeps ONE entry per transaction.
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PAYMENT_STATUS } from '../types/index.js';
import { upsertTransaction } from '../utils/history.js';

const initialPaymentState = {
  status: PAYMENT_STATUS.IDLE,
  transactionId: null, // created once per payment with crypto.randomUUID()
  attempt: 0, // how many times we have tried this transaction
  createdAt: null, // when the first attempt started
  current: null, // { amount, currency, cardLast4, cardType } shown on result screens
  result: null, // { reference } on success, { errorType, message } on failure
};

export const usePaymentStore = create(
  persist(
    (set) => ({
      ...initialPaymentState,
      transactions: [], // newest first
      selectedTransactionId: null, // history item shown in the details view

      /** Start an attempt: create the transaction ID only on the first attempt. */
      startAttempt: ({ transactionId, current }) =>
        set((state) => ({
          status: PAYMENT_STATUS.PROCESSING,
          transactionId: state.transactionId ?? transactionId,
          createdAt: state.createdAt ?? new Date().toISOString(),
          current: current ?? state.current,
          attempt: state.attempt + 1,
          result: null,
        })),

      /** Save how the attempt ended, and add/update the history entry. */
      finishAttempt: (status, result) =>
        set((state) => ({
          status,
          result,
          transactions: upsertTransaction(state.transactions, {
            id: state.transactionId,
            amount: state.current.amount,
            currency: state.current.currency,
            cardLast4: state.current.cardLast4,
            cardType: state.current.cardType,
            status,
            attempts: state.attempt,
            createdAt: state.createdAt,
            timestamp: new Date().toISOString(),
            reference: result?.reference ?? null,
            failureReason: result?.message ?? null,
          }),
        })),

      /** Go back to an empty form for a brand new payment. */
      reset: () => set(initialPaymentState),

      /** Open / close a history item's details. */
      selectTransaction: (id) => set({ selectedTransactionId: id }),
      clearSelection: () => set({ selectedTransactionId: null }),

      /** Delete every saved transaction (also clears localStorage via persist). */
      clearHistory: () => set({ transactions: [], selectedTransactionId: null }),

      /** Delete one saved transaction and close its details view. */
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
          selectedTransactionId:
            state.selectedTransactionId === id ? null : state.selectedTransactionId,
        })),
    }),
    {
      name: 'payment-gateway-history', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only the history is saved. A half-finished payment is NOT restored
      // after a refresh, so the user never gets stuck on "Processing".
      partialize: (state) => ({ transactions: state.transactions }),
    },
  ),
);
