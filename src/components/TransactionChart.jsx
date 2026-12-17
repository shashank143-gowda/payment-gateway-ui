// TransactionChart: bar chart of transactions per day for the last 7 days.
// One series, so no legend. Hover or focus a day to see its details. Each
// bar is a focusable list item with a full aria-label, so keyboard and
// screen-reader users get the same numbers as the tooltip.
import { useMemo } from 'react';
import { formatMoney } from '../utils/formatMoney.js';
import { dailyTotals } from '../utils/history.js';

function dayName(date, index, total) {
  if (index === total - 1) return 'Today';
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function fullDate(date) {
  return date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
}

function amountsText(totals) {
  const currencies = Object.keys(totals);
  return currencies.length ? currencies.map((c) => formatMoney(totals[c], c)).join(' + ') : 'nothing';
}

export default function TransactionChart({ transactions }) {
  const days = useMemo(() => dailyTotals(transactions, 7), [transactions]);
  const max = Math.max(1, ...days.map((d) => d.count));
  const weekTotal = days.reduce((sum, d) => sum + d.count, 0);

  return (
    <figure className="chart">
      <figcaption className="chart__head">
        <span className="chart__title">Last 7 days</span>
        <span className="chart__total">
          {weekTotal} {weekTotal === 1 ? 'transaction' : 'transactions'}
        </span>
      </figcaption>

      <ul className="chart__bars" aria-label="Transactions per day, last 7 days">
        {days.map((d, i) => {
          const label = `${fullDate(d.date)}: ${d.count} ${
            d.count === 1 ? 'transaction' : 'transactions'
          }, ${d.successCount} successful, ${amountsText(d.totals)} collected`;
          const edge = i === 0 ? ' chart__col--first' : i === days.length - 1 ? ' chart__col--last' : '';
          return (
            <li key={d.date.toISOString()} className={`chart__col${edge}`} tabIndex={0} aria-label={label}>
              <span className="chart__plot" aria-hidden="true">
                {d.count > 0 && (
                  <span className="chart__bar" style={{ height: `${(d.count / max) * 100}%` }} />
                )}
              </span>
              <span className="chart__day" aria-hidden="true">
                {dayName(d.date, i, days.length)}
              </span>
              <span className="chart__tip" aria-hidden="true">
                <strong>{fullDate(d.date)}</strong>
                <span>
                  {d.count} {d.count === 1 ? 'transaction' : 'transactions'}
                </span>
                <span>{d.successCount} successful</span>
                {Object.keys(d.totals).map((c) => (
                  <span key={c} className="chart__tip-amount">
                    {formatMoney(d.totals[c], c)}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
