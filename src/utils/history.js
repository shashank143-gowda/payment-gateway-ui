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
