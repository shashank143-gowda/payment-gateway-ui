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

/**
 * Which date group a transaction belongs to in the history list:
 * "Today", "Yesterday", "Earlier this week", "Earlier this month",
 * or the month name (e.g. "November 2026") for anything older.
 */
export function dateGroupLabel(iso, now = new Date()) {
  const when = new Date(iso);
  const { day, week, month } = periodStarts(now);
  const yesterday = new Date(day);
  yesterday.setDate(day.getDate() - 1);
  if (when >= day) return 'Today';
  if (when >= yesterday) return 'Yesterday';
  if (when >= week) return 'Earlier this week';
  if (when >= month) return 'Earlier this month';
  return when.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/**
 * Split a newest-first list into consecutive date groups, using the time
 * shown on each row (last update).
 * @returns {{ label: string, items: import('../types/index.js').Transaction[] }[]}
 */
export function groupByDate(list, now = new Date()) {
  const groups = [];
  for (const txn of list) {
    const label = dateGroupLabel(txn.timestamp, now);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(txn);
    else groups.push({ label, items: [txn] });
  }
  return groups;
}

/**
 * Does a transaction match the search box text? Looks at the transaction ID,
 * bank reference, card last 4 digits and amount ("1250", "1,250.50" and
 * "₹1,250.50" all match an amount of 1250.5). Case does not matter.
 */
export function matchesSearch(txn, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const text = [txn.id, txn.reference, txn.cardLast4].filter(Boolean).join(' ').toLowerCase();
  if (text.includes(q)) return true;
  // Amount: compare digits and the decimal point only, ignoring symbols and commas.
  const qNumber = q.replace(/[^\d.]/g, '');
  if (!qNumber) return false;
  const amount = Number(txn.amount);
  return String(amount).includes(qNumber) || amount.toFixed(2).includes(qNumber);
}

/**
 * One entry per day for the last `days` days (oldest first, today last), for
 * the history chart. Each day has the same totals as summarizeSince().
 */
export function dailyTotals(list, days = 7, now = new Date()) {
  const today = periodStarts(now).day;
  const result = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const start = new Date(today);
    start.setDate(today.getDate() - i);
    const end = new Date(start);
    end.setDate(start.getDate() + 1);
    const inDay = list.filter((txn) => {
      const when = new Date(txn.createdAt ?? txn.timestamp);
      return when >= start && when < end;
    });
    result.push({ date: start, ...summarizeSince(inDay, start) });
  }
  return result;
}
