import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ui.css";
import "./site.css";

export default function SiteHeader({ links = [] }) {
  const { user } = useAuth();
  return (
    <header className="site-header">
      <div className="site-inner">
        <Link to="/" className="site-brand">Spend<span>Smart</span></Link>
        <nav className="site-links" aria-label="Page sections">
          {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <div className="site-actions">
          {user ? (
            <Link className="btn btn-primary" to="/dashboard">Open app</Link>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/auth">Login</Link>
              <Link className="btn btn-primary" to="/auth" state={{ mode: "register" }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}