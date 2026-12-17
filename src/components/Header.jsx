// Header: the top bar of the page, with the light / dark mode toggle.
import { useTheme } from '../hooks/useTheme.js';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="header">
      <div className="header__inner">
        <h1 className="header__title">
          <span className="header__logo" aria-hidden="true">◆</span> PayDemo
        </h1>
        <div className="header__right">
          <span className="header__tag">
            <span className="dot" aria-hidden="true" /> Test mode
          </span>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label="Dark mode"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
