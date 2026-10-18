// components/StatCard.jsx
import "./ui.css";

export default function StatCard({ label, value, icon: Icon, hint, tone = "accent" }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}>{Icon && <Icon size={20} />}</div>
      <div>
        <p className="muted stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {hint && <p className="muted stat-hint">{hint}</p>}
      </div>
    </div>
  );
}