import { Receipt, Trophy, Target, ShieldCheck, Users, ArrowLeftRight, Flame, Download, PiggyBank } from "lucide-react";
import "./insights.css";

const ICONS = {
  "first-expense": Receipt, "ten-expenses": Trophy, "budget-set": Target,
  "on-budget": ShieldCheck, group: Users, settled: ArrowLeftRight,
  streak: Flame, exporter: Download, saver: PiggyBank,
};

export default function BadgeGrid({ badges }) {
  return (
    <ul className="badge-grid">
      {badges.map((b) => {
        const Icon = ICONS[b.id] ?? Trophy;
        return (
          <li key={b.id} className={`badge-card ${b.earned ? "" : "locked"}`}>
            <div className="badge-icon"><Icon size={22} /></div>
            <h3>{b.title}</h3>
            <p>{b.desc}</p>
            <span className="badge-state" style={{ color: b.earned ? "var(--accent-2)" : "var(--muted)" }}>
              {b.earned ? "Earned" : "Locked"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}