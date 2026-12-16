// Header: the top bar of the page. A small, presentational component (no logic).
export default function Header() {
  return (
    <header className="header">
      <h1 className="header__title">
        <span aria-hidden="true">💳</span> PayDemo
      </h1>
      <span className="header__tag">Mock payment gateway</span>
    </header>
  );
}
