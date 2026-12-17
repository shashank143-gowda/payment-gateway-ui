// TransactionHistory: the right column. Lists every transaction (one row per
// transaction ID, retries update the same row). Click a row to see details.
import { usePaymentStore } from '../store/paymentStore.js';
import { formatMoney } from '../utils/formatMoney.js';
import { formatDateTime, shortId, STATUS_LABELS } from '../utils/history.js';
import StatusPill from './StatusPill.jsx';
import TransactionDetails from './TransactionDetails.jsx';
import TransactionSummary from './TransactionSummary.jsx';

export default function TransactionHistory() {
  const transactions = usePaymentStore((s) => s.transactions);
  const selectTransaction = usePaymentStore((s) => s.selectTransaction);
  const clearHistory = usePaymentStore((s) => s.clearHistory);

  const handleClear = () => {
    if (window.confirm('Delete all saved transactions? This cannot be undone.')) {
      clearHistory();
    }
  };

  return (
    <section className="panel" aria-labelledby="history-heading">
      <div className="history__head">
        <h2 id="history-heading">Transaction history</h2>
        {transactions.length > 0 && (
          <span className="history__actions">
            <span className="history__count">{transactions.length}</span>
            <button type="button" className="history__clear" onClick={handleClear}>
              Clear history
            </button>
          </span>
        )}
      </div>

      {transactions.length > 0 && <TransactionSummary transactions={transactions} />}

      {transactions.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true">🧾</span>
          <p className="muted">No transactions yet. Your payments will appear here.</p>
        </div>
      ) : (
        <ul className="history__list">
          {transactions.map((txn) => (
            <li key={txn.id}>
              <button
                type="button"
                className="history__item"
                data-txn-id={txn.id}
                onClick={() => selectTransaction(txn.id)}
                aria-label={`${formatMoney(txn.amount, txn.currency)}, ${
                  STATUS_LABELS[txn.status]
                }, ${formatDateTime(txn.timestamp)}. View details`}
              >
                <span className="history__main">
                  <span className="history__amount">{formatMoney(txn.amount, txn.currency)}</span>
                  <span className="history__meta mono">#{shortId(txn.id)}</span>
                </span>
                <span className="history__side">
                  <StatusPill status={txn.status} />
                  <span className="history__meta">{formatDateTime(txn.timestamp)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <TransactionDetails />
    </section>
  );
}
