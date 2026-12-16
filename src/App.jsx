// App = the page layout. It only arranges sections; the real work lives in
// components/, hooks/, utils/, services/ and store/ (added in later commits).
import Header from './components/Header.jsx';
import { usePaymentStore } from './store/paymentStore.js';

export default function App() {
  // Read the current payment status from the global Zustand store.
  const status = usePaymentStore((state) => state.status);

  return (
    <div className="app">
      <Header />

      <main className="layout">
        {/* Left column: card preview + payment form (coming in the next commits) */}
        <section className="panel" aria-labelledby="pay-heading">
          <h2 id="pay-heading">Make a payment</h2>
          <p className="muted">
            The payment form and live card preview will appear here.
          </p>
          <p className="muted">
            Current status: <strong>{status}</strong>
          </p>
        </section>

        {/* Right column: transaction history (coming in a later commit) */}
        <section className="panel" aria-labelledby="history-heading">
          <h2 id="history-heading">Transaction history</h2>
          <p className="muted">No transactions yet.</p>
        </section>
      </main>

      <footer className="footer">
        Demo only. No real money is charged; payments go to a mock gateway.
      </footer>
    </div>
  );
}
