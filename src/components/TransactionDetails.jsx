// TransactionDetails: a pop-up with every detail of one past transaction.
// Uses the native <dialog> element: showModal() traps focus inside it and the
// Escape key closes it. When it closes we put focus back on the row the user
// clicked, so they never lose their place.
import { useEffect, useRef } from 'react';
import { usePaymentStore } from '../store/paymentStore.js';
import { formatMoney } from '../utils/formatMoney.js';
import { formatDateTime } from '../utils/history.js';
import { CARD_LABELS } from '../utils/cardUtils.js';
import { MAX_ATTEMPTS } from '../types/index.js';
import StatusPill from './StatusPill.jsx';

export default function TransactionDetails() {
  const selectedId = usePaymentStore((s) => s.selectedTransactionId);
  const transactions = usePaymentStore((s) => s.transactions);
  const clearSelection = usePaymentStore((s) => s.clearSelection);
  const dialogRef = useRef(null);

  const txn = transactions.find((t) => t.id === selectedId);

  // Open or close the dialog when the selection changes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (txn && !dialog.open) dialog.showModal();
    if (!txn && dialog.open) dialog.close();
  }, [txn]);

  // Runs for every way of closing (button, Escape key).
  function handleClose() {
    clearSelection();
    // Return focus to the history row that opened the dialog.
    document.querySelector(`[data-txn-id="${selectedId}"]`)?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      className="details"
      aria-labelledby="details-heading"
      onClose={handleClose}
    >
      {txn && (
        <>
          <div className="details__head">
            <h3 id="details-heading">Transaction details</h3>
            <StatusPill status={txn.status} />
          </div>
          <p className="details__amount">{formatMoney(txn.amount, txn.currency)}</p>

          <dl className="summary">
            <div>
              <dt>Transaction ID</dt>
              <dd className="mono">{txn.id}</dd>
            </div>
            <div>
              <dt>Card</dt>
              <dd>
                {CARD_LABELS[txn.cardType]} ···· {txn.cardLast4}
              </dd>
            </div>
            <div>
              <dt>Attempts</dt>
              <dd>
                {txn.attempts} of {MAX_ATTEMPTS}
              </dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>{formatDateTime(txn.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(txn.timestamp)}</dd>
            </div>
            {txn.reference && (
              <div>
                <dt>Bank reference</dt>
                <dd className="mono">{txn.reference}</dd>
              </div>
            )}
            {txn.failureReason && (
              <div>
                <dt>Reason</dt>
                <dd>{txn.failureReason}</dd>
              </div>
            )}
          </dl>

          {/* method="dialog" closes the dialog without any JavaScript */}
          <form method="dialog">
            <button type="submit" className="btn btn--primary details__close">
              Close
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}
