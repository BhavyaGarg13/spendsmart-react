import { Link } from "react-router-dom";
import "../components/ui.css";
import "../components/site.css";

export default function NotFound() {
  return (
    <div className="notfound">
      <h1>404</h1>
      <p className="muted">We couldn't find that page.</p>
      <div className="row">
        <Link to="/" className="btn btn-primary">Go to Home</Link>
        <Link to="/dashboard" className="btn btn-ghost">Open dashboard</Link>
      </div>
    </div>
  );
}