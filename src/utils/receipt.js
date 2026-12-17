// Receipt for a successful payment. receiptHtml() is pure (easy to test);
// printReceipt() prints it from a hidden iframe, so the browser's print
// dialog opens with only the receipt. "Save as PDF" there downloads it.
import { CARD_LABELS } from './cardUtils.js';
import { formatMoney } from './formatMoney.js';
import { formatDateTime } from './history.js';

/** Escape text before putting it inside HTML. */
export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

/** Full HTML document for one transaction's receipt. */
export function receiptHtml(txn) {
  const rows = [
    ['Transaction ID', txn.id],
    ['Bank reference', txn.reference],
    ['Date', formatDateTime(txn.timestamp)],
    ['Card', `${CARD_LABELS[txn.cardType] ?? 'Card'} ···· ${txn.cardLast4 ?? ''}`],
    ['Attempts', txn.attempts],
    ['Status', 'Paid'],
  ]
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Receipt ${escapeHtml(txn.id)}</title>
<style>
  body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #171a2c; margin: 2rem; }
  .receipt { max-width: 420px; margin: 0 auto; border: 1px solid #e4e6f0; border-radius: 12px; padding: 1.5rem; }
  h1 { font-size: 1.1rem; margin: 0; }
  .brand { color: #5b4bff; }
  .amount { font-size: 2rem; font-weight: 800; margin: 1rem 0 0.25rem; }
  .paid { color: #12805c; font-weight: 700; margin: 0 0 1rem; }
  table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
  th, td { padding: 0.45rem 0; border-top: 1px solid #e4e6f0; vertical-align: top; }
  th { text-align: left; color: #6b7088; font-weight: 500; }
  td { text-align: right; word-break: break-all; font-family: ui-monospace, Consolas, monospace; }
  .note { margin-top: 1.25rem; font-size: 0.75rem; color: #6b7088; text-align: center; }
</style>
</head>
<body>
  <div class="receipt">
    <h1><span class="brand">◆</span> PayDemo receipt</h1>
    <p class="amount">${escapeHtml(formatMoney(txn.amount, txn.currency))}</p>
    <p class="paid">✓ Payment successful</p>
    <table>${rows}</table>
    <p class="note">Demo only. No real money was charged.</p>
  </div>
</body>
</html>`;
}

/** Open the print dialog with the receipt. */
export function printReceipt(txn) {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(frame);
  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(receiptHtml(txn));
  doc.close();
  frame.contentWindow.focus();
  frame.contentWindow.print();
  // print() blocks until the dialog closes in most browsers; clean up after.
  setTimeout(() => frame.remove(), 1000);
}
