// TransactionSummary: totals for today, this week and this month.
// Counts every transaction; the amount only includes successful payments,
// shown per currency.
import { useMemo } from 'react';
import { formatMoney } from '../utils/formatMoney.js';
import { summarizeByPeriod } from '../utils/history.js';

const PERIODS = [
  { key: 'day', label: 'Today' },
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
];

export default function TransactionSummary({ transactions }) {
  const summary = useMemo(() => summarizeByPeriod(transactions), [transactions]);

  return (
    <dl className="summary" aria-label="Transaction totals">
      {PERIODS.map(({ key, label }) => {
        const { count, successCount, totals } = summary[key];
        const currencies = Object.keys(totals);
        return (
          <div className="summary__card" key={key}>
            <dt className="summary__label">{label}</dt>
            <dd className="summary__count">
              {count} <span className="summary__unit">{count === 1 ? 'txn' : 'txns'}</span>
            </dd>
            <dd className="summary__meta">{successCount} successful</dd>
            <dd className="summary__amount">
              {currencies.length === 0
                ? '—'
                : currencies.map((cur) => (
                    <span key={cur}>{formatMoney(totals[cur], cur)}</span>
                  ))}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
