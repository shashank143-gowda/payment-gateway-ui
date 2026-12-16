// StatusScreen: shows the right screen for the current payment status.
// Each result screen focuses its heading (useFocusOnMount) so keyboard and
// screen-reader users land on the result instead of losing their place.
import { PAYMENT_STATUS, CARD_TYPE } from '../types/index.js';
import { formatMoney } from '../utils/formatMoney.js';
import { CARD_LABELS } from '../utils/cardUtils.js';
import { useFocusOnMount } from '../hooks/useFocusOnMount.js';
import { useSlowHint } from '../hooks/useSlowHint.js';

function PaymentSummary({ current, transactionId }) {
  if (!current) return null;
  const brand = current.cardType !== CARD_TYPE.UNKNOWN ? CARD_LABELS[current.cardType] : 'Card';
  return (
    <dl className="summary">
      <div>
        <dt>Amount</dt>
        <dd>{formatMoney(current.amount, current.currency)}</dd>
      </div>
      <div>
        <dt>Card</dt>
        <dd>
          {brand} ···· {current.cardLast4}
        </dd>
      </div>
      <div>
        <dt>Transaction ID</dt>
        <dd className="mono">{transactionId}</dd>
      </div>
    </dl>
  );
}

function ProcessingView({ current }) {
  const headingRef = useFocusOnMount('processing');
  const slow = useSlowHint(true);
  return (
    <div className="status status--processing">
      <div className="spinner" aria-hidden="true" />
      <h2 ref={headingRef} tabIndex={-1}>
        Processing payment…
      </h2>
      {current && <p className="status__amount">{formatMoney(current.amount, current.currency)}</p>}
      {/* role=status: screen readers announce this text when it changes */}
      <p className="muted" role="status">
        {slow
          ? 'Still waiting for the bank. This can take a few seconds on a slow network.'
          : 'Please do not refresh or close this page.'}
      </p>
    </div>
  );
}

function SuccessView({ current, transactionId, result, onDone }) {
  const headingRef = useFocusOnMount('success');
  return (
    <div className="status status--success">
      <div className="status__icon" aria-hidden="true">✓</div>
      <h2 ref={headingRef} tabIndex={-1}>
        Payment successful
      </h2>
      <p className="muted">Bank reference: <span className="mono">{result?.reference}</span></p>
      <PaymentSummary current={current} transactionId={transactionId} />
      <button type="button" className="btn btn--primary" onClick={onDone}>
        Make another payment
      </button>
    </div>
  );
}

function FailureView({ status, current, transactionId, result, onDone }) {
  const isTimeout = status === PAYMENT_STATUS.TIMEOUT;
  const headingRef = useFocusOnMount(status);
  return (
    <div className={`status ${isTimeout ? 'status--timeout' : 'status--failed'}`}>
      <div className="status__icon" aria-hidden="true">{isTimeout ? '⏱' : '✕'}</div>
      <h2 ref={headingRef} tabIndex={-1}>
        {isTimeout ? 'Payment timed out' : 'Payment failed'}
      </h2>
      <p className="status__message" role="alert">
        {result?.message}
      </p>
      <PaymentSummary current={current} transactionId={transactionId} />
      <button type="button" className="btn btn--secondary" onClick={onDone}>
        Back to payment form
      </button>
    </div>
  );
}

export default function StatusScreen({ status, current, transactionId, result, onDone }) {
  const props = { status, current, transactionId, result, onDone };
  switch (status) {
    case PAYMENT_STATUS.PROCESSING:
      return <ProcessingView {...props} />;
    case PAYMENT_STATUS.SUCCESS:
      return <SuccessView {...props} />;
    case PAYMENT_STATUS.FAILED:
    case PAYMENT_STATUS.TIMEOUT:
      return <FailureView {...props} />;
    default:
      return null;
  }
}
