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
    <dl className="period-stats" aria-label="Transaction totals">
      {PERIODS.map(({ key, label }) => {
        const { count, successCount, totals } = summary[key];
        const currencies = Object.keys(totals);
        return (
          <div className="period-stats__card" key={key}>
            <dt className="period-stats__label">{label}</dt>
            <dd className="period-stats__amount">
              {currencies.length === 0
                ? '—'
                : currencies.map((cur) => (
                    <span key={cur}>{formatMoney(totals[cur], cur)}</span>
                  ))}
            </dd>
            <dd className="period-stats__meta">
              <span>
                <strong>{count}</strong> {count === 1 ? 'transaction' : 'transactions'}
              </span>
              <span className="period-stats__success">
                <strong>{successCount}</strong> successful
                {count > 0 && (
                  <span className="period-stats__rate">
                    {' '}({Math.round((successCount / count) * 100)}%)
                  </span>
                )}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
