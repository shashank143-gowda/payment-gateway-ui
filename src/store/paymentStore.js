// Global state with Zustand.
// Why Zustand: it is tiny, needs no Provider or boilerplate, and a store is
// just a hook. Redux Toolkit would also work, but is heavier for an app this size.
//
// This first version only holds the payment status. Later commits add the
// transaction ID, attempt count, history (saved to localStorage) and actions.
import { create } from 'zustand';
import { PAYMENT_STATUS } from '../types/index.js';

export const usePaymentStore = create((set) => ({
  status: PAYMENT_STATUS.IDLE,

  // Change the lifecycle state, e.g. setStatus(PAYMENT_STATUS.PROCESSING)
  setStatus: (status) => set({ status }),

  // Go back to the start (used after a result screen).
  reset: () => set({ status: PAYMENT_STATUS.IDLE }),
}));
