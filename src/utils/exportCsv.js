// Turn the transaction history into a CSV file that opens in Excel or
// Google Sheets. Pure helpers first (easy to test), then the browser download.
import { CARD_LABELS } from './cardUtils.js';
import { STATUS_LABELS } from './history.js';

const COLUMNS = [
  ['Transaction ID', (t) => t.id],
  ['Started', (t) => t.createdAt],
  ['Last updated', (t) => t.timestamp],
  ['Amount', (t) => Number(t.amount).toFixed(2)],
  ['Currency', (t) => t.currency],
  ['Status', (t) => STATUS_LABELS[t.status] ?? t.status],
  ['Attempts', (t) => t.attempts],
  ['Card', (t) => CARD_LABELS[t.cardType] ?? ''],
  ['Card last 4', (t) => t.cardLast4],
  ['Bank reference', (t) => t.reference],
  ['Failure reason', (t) => t.failureReason],
];

/**
 * Quote a value for CSV. Also stops spreadsheet formula injection: a cell that
 * starts with = + - or @ is prefixed with ' so Excel shows it as text.
 */
export function csvCell(value) {
  if (value === null || value === undefined) return '';
  let text = String(value);
  if (/^[=+\-@]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Build the CSV text (header row + one row per transaction). */
export function toCsv(transactions) {
  const header = COLUMNS.map(([name]) => csvCell(name)).join(',');
  const rows = transactions.map((t) => COLUMNS.map(([, get]) => csvCell(get(t))).join(','));
  return [header, ...rows].join('\r\n');
}

/** "transactions-2026-12-17.csv" */
export function csvFileName(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `transactions-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.csv`;
}

/** Start a download of the CSV in the browser. */
export function downloadCsv(transactions) {
  // The BOM (\uFEFF) makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF', toCsv(transactions)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = csvFileName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
