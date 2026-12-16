// Header: the top bar of the page. A small, presentational component (no logic).
export default function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <h1 className="header__title">
          <span className="header__logo" aria-hidden="true">◆</span> PayDemo
        </h1>
        <span className="header__tag">
          <span className="dot" aria-hidden="true" /> Test mode
        </span>
      </div>
    </header>
  );
}
