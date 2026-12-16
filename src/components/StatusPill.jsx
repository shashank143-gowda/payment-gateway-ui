// StatusPill: coloured label for Success / Failed / Timeout.
// Colour is never the only signal: the text is always shown too.
import { STATUS_LABELS } from '../utils/history.js';

export default function StatusPill({ status }) {
  return <span className={`pill pill--${status}`}>{STATUS_LABELS[status] ?? status}</span>;
}
