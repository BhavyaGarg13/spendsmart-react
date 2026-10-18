import { Link } from "react-router-dom";
import "./site.css";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="site-brand">Spend<span>Smart</span></p>
          <p className="muted small">Know where your money goes. Always.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/auth">Login</Link>
        </nav>
        <p className="muted small">
          Built with React, Vite and Chart.js. Your data stays in your browser.
        </p>
      </div>
      <p className="muted small footer-copy">© {new Date().getFullYear()} SpendSmart. A student project.</p>
    </footer>
  );
}