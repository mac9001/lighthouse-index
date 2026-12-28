import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#141923" stroke="#f59e0b" strokeWidth="1.4" />
              <path d="M2 11L18 12.2L2 16.5Z" fill="#fcd34d" fillOpacity="0.28" />
              <path d="M34 11L18 12.2L34 16.5Z" fill="#fcd34d" fillOpacity="0.28" />
              <path d="M12.5 30H23.5L21.2 14.5H14.8L12.5 30Z" fill="#e2e8f0" />
              <path d="M13.8 21.8H22.2L21.6 17.8H14.4L13.8 21.8Z" fill="#f59e0b" />
              <path d="M13 27.5H23L22.5 24.4H13.5L13 27.5Z" fill="#141923" />
              <rect x="14.2" y="13" width="7.6" height="1.8" rx="0.6" fill="#94a3b8" />
              <rect x="15.2" y="9" width="5.6" height="4" rx="0.6" fill="#fcd34d" />
              <path d="M14.2 9L18 5.5L21.8 9H14.2Z" fill="#f59e0b" />
            </svg>
            <span>Lighthouses Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/lighthouses/">Lighthouses</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Lighthouses Index &middot; Open-data global atlas of coastal beacons &amp; Fresnel optics &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/lighthouses/">Lighthouses</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
