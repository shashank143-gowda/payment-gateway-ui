// Pure helpers for the transaction history (no React, easy to test).

/**
 * Add a transaction, or replace the existing one with the same ID.
 * This is what keeps retries from creating duplicate rows.
 * Returns a NEW array (never changes the old one), newest first.
 * @param {import('../types/index.js').Transaction[]} list
 * @param {import('../types/index.js').Transaction} transaction
 */
export function upsertTransaction(list, transaction) {
  const others = list.filter((item) => item.id !== transaction.id);
  return [transaction, ...others];
}

/** "16 Dec 2026, 9:05 pm" in the user's own time zone. */
export function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** First 8 characters of the UUID, enough to recognise it in a list. */
export function shortId(id) {
  return id ? id.slice(0, 8) : '';
}

/** Human label for each status. */
export const STATUS_LABELS = {
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
  processing: 'Processing',
  idle: 'Idle',
};

/**
 * Start of today, this week (Monday) and this month, in the user's local time.
 * @param {Date} now
 */
export function periodStarts(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysSinceMonday = (day.getDay() + 6) % 7; // Sunday = 6, Monday = 0
  const week = new Date(day);
  week.setDate(day.getDate() - daysSinceMonday);
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  return { day, week, month };
}

/**
 * Totals for one period: how many transactions, how many succeeded, and the
 * successful amount per currency (INR and USD are never added together).
 * @param {import('../types/index.js').Transaction[]} list
 * @param {Date} since
 */
export function summarizeSince(list, since) {
  const summary = { count: 0, successCount: 0, totals: {} };
  for (const txn of list) {
    const when = new Date(txn.createdAt ?? txn.timestamp);
    if (Number.isNaN(when.getTime()) || when < since) continue;
    summary.count += 1;
    if (txn.status === 'success') {
      summary.successCount += 1;
      summary.totals[txn.currency] = (summary.totals[txn.currency] ?? 0) + Number(txn.amount);
    }
  }
  return summary;
}

/** Summaries for today, this week and this month. */
export function summarizeByPeriod(list, now = new Date()) {
  const starts = periodStarts(now);
  return {
    day: summarizeSince(list, starts.day),
    week: summarizeSince(list, starts.week),
    month: summarizeSince(list, starts.month),
  };
}
