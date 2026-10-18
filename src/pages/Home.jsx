import { Link } from "react-router-dom";
import "../components/ui.css";

export default function Home() {
  return (
    <div style={{ padding: 32, maxWidth: 720, margin: "0 auto" }}>
      <h1>
        Spend<span style={{ color: "var(--accent)" }}>Smart</span>
      </h1>
      <p className="muted" style={{ margin: "8px 0 20px" }}>
        Know where your money goes. Always.
      </p>
      <Link to="/auth" className="btn btn-primary">
        Get Started
      </Link>
    </div>
  );
}