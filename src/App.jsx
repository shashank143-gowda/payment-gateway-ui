// App = the page layout. It only arranges sections; the real work lives in
// components/, hooks/, utils/, services/ and store/.
import Header from './components/Header.jsx';
import CheckoutPanel from './components/CheckoutPanel.jsx';
import TransactionHistory from './components/TransactionHistory.jsx';

export default function App() {
  return (
    <div className="app">
      {/* Skip link: keyboard users can jump straight to the form */}
      <a className="skip-link" href="#main">
        Skip to payment
      </a>
      <Header />

      <main id="main" className="layout" tabIndex={-1}>
        {/* Left column: card preview, form and status screens */}
        <CheckoutPanel />

        {/* Right column: saved transaction history */}
        <TransactionHistory />
      </main>

      <footer className="footer">
        Demo only. No real money is charged; payments go to a mock gateway.
      </footer>
    </div>
  );
}
