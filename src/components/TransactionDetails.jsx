// TransactionDetails: a pop-up with every detail of one past transaction.
// Uses the native <dialog> element: showModal() traps focus inside it and the
// Escape key closes it. When it closes we put focus back on the row the user
// clicked, so they never lose their place.
import { useEffect, useRef, useState } from 'react';
import { usePaymentStore } from '../store/paymentStore.js';
import { formatMoney } from '../utils/formatMoney.js';
import { formatDateTime } from '../utils/history.js';
import { CARD_LABELS } from '../utils/cardUtils.js';
import { MAX_ATTEMPTS } from '../types/index.js';
import { printReceipt } from '../utils/receipt.js';
import StatusPill from './StatusPill.jsx';

export default function TransactionDetails() {
  const selectedId = usePaymentStore((s) => s.selectedTransactionId);
  const transactions = usePaymentStore((s) => s.transactions);
  const clearSelection = usePaymentStore((s) => s.clearSelection);
  const deleteTransaction = usePaymentStore((s) => s.deleteTransaction);
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const txn = transactions.find((t) => t.id === selectedId);

  // Open or close the dialog when the selection changes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (txn && !dialog.open) dialog.showModal();
    if (!txn && dialog.open) dialog.close();
  }, [txn]);

  // Hide the "Copied" message again after a moment, or when another item opens.
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  useEffect(() => setCopied(false), [selectedId]);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(txn.id);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS); the ID is still selectable.
    }
  }

  function handleDelete() {
    if (window.confirm('Delete this transaction from history? This cannot be undone.')) {
      deleteTransaction(txn.id);
    }
  }

  // Runs for every way of closing (button, Escape key).
  function handleClose() {
    clearSelection();
    // Return focus to the history row that opened the dialog. If that row was
    // just deleted, fall back to the history heading.
    const row = document.querySelector(`[data-txn-id="${selectedId}"]`);
    (row ?? document.getElementById('history-heading'))?.focus();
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
              <dd className="details__id">
                <span className="mono">{txn.id}</span>
                <button
                  type="button"
                  className="details__copy"
                  onClick={copyId}
                  aria-label="Copy transaction ID"
                >
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
                <span className="visually-hidden" aria-live="polite">
                  {copied ? 'Transaction ID copied' : ''}
                </span>
              </dd>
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
          {txn.status === 'success' && (
            <button
              type="button"
              className="btn btn--secondary details__receipt"
              onClick={() => printReceipt(txn)}
            >
              Download receipt
            </button>
          )}
          <div className="details__actions">
            <button type="button" className="btn details__delete" onClick={handleDelete}>
              Delete
            </button>
            <form method="dialog">
              <button type="submit" className="btn btn--primary details__close">
                Close
              </button>
            </form>
          </div>
        </>
      )}
    </dialog>
  );
}
