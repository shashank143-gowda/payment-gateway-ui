// TransactionHistory: the right column. Lists every transaction (one row per
// transaction ID, retries update the same row). Click a row to see details.
import { useState } from 'react';
import { usePaymentStore } from '../store/paymentStore.js';
import { formatMoney } from '../utils/formatMoney.js';
import { downloadCsv } from '../utils/exportCsv.js';
import {
  formatDateTime,
  groupByDate,
  matchesSearch,
  shortId,
  STATUS_LABELS,
} from '../utils/history.js';
import StatusPill from './StatusPill.jsx';
import TransactionDetails from './TransactionDetails.jsx';
import TransactionSummary from './TransactionSummary.jsx';
import TransactionChart from './TransactionChart.jsx';

const FILTERS = ['all', 'success', 'failed', 'timeout'];

export default function TransactionHistory() {
  const transactions = usePaymentStore((s) => s.transactions);
  const selectTransaction = usePaymentStore((s) => s.selectTransaction);
  const clearHistory = usePaymentStore((s) => s.clearHistory);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  // Search first, then the status filter; chip counts follow the search.
  const searched = transactions.filter((t) => matchesSearch(t, query));
  const countFor = (f) =>
    f === 'all' ? searched.length : searched.filter((t) => t.status === f).length;
  const visible = filter === 'all' ? searched : searched.filter((t) => t.status === filter);

  const handleClear = () => {
    if (window.confirm('Delete all saved transactions? This cannot be undone.')) {
      clearHistory();
    }
  };

  return (
    <section className="panel" aria-labelledby="history-heading">
      <div className="history__head">
        <h2 id="history-heading" tabIndex={-1}>Transaction history</h2>
        {transactions.length > 0 && (
          <span className="history__actions">
            <span className="history__count">{transactions.length}</span>
            <button
              type="button"
              className="history__export"
              onClick={() => downloadCsv(visible)}
              disabled={visible.length === 0}
              title="Download the transactions shown below as a CSV file"
            >
              Export CSV
            </button>
            <button type="button" className="history__clear" onClick={handleClear}>
              Clear history
            </button>
          </span>
        )}
      </div>

      {transactions.length > 0 && <TransactionSummary transactions={transactions} />}
      {transactions.length > 0 && <TransactionChart transactions={transactions} />}

      {transactions.length > 0 && (
        <div className="history__search">
          <label htmlFor="history-search" className="visually-hidden">
            Search transactions
          </label>
          <input
            id="history-search"
            type="search"
            className="history__search-input"
            placeholder="Search by amount, last 4 digits or ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
      )}

      {transactions.length > 0 && (
        <div className="history__filters" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`history__filter${filter === f ? ' history__filter--active' : ''}`}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : STATUS_LABELS[f]}
              <span className="history__filter-count">{countFor(f)}</span>
            </button>
          ))}
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true">🧾</span>
          <p className="muted">No transactions yet. Your payments will appear here.</p>
        </div>
      ) : visible.length === 0 ? (
        <p className="muted history__none" role="status">
          {query.trim()
            ? `No ${filter === 'all' ? '' : `${STATUS_LABELS[filter].toLowerCase()} `}transactions match "${query.trim()}".`
            : `No ${STATUS_LABELS[filter].toLowerCase()} transactions.`}
        </p>
      ) : (
        <div className="history__list">
          {groupByDate(visible).map((group) => (
            <section key={`${group.label}-${group.items[0].id}`} className="history__group" aria-label={group.label}>
              <h3 className="history__group-title">{group.label}</h3>
              <ul className="history__group-list">
                {group.items.map((txn) => (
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
            </section>
          ))}
        </div>
      )}

      <TransactionDetails />
    </section>
  );
}
