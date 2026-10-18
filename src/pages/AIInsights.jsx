import { Link } from "react-router-dom";
import { useExpenses } from "../context/ExpenseContext";
import { useInsights } from "../hooks/useInsights";
import ScoreRing from "../components/ScoreRing";
import InsightCard from "../components/InsightCard";
import BadgeGrid from "../components/BadgeGrid";
import EmptyState from "../components/EmptyState";
import "../components/ui.css";
import "../components/budget.css";
import "../components/insights.css";
import "./Dashboard.css";

export default function AIInsights() {
  const { expenses } = useExpenses();
  const { fmt, health, insights, recurring, tip, badges } = useInsights();

  if (expenses.length === 0) {
    return (
      <div>
        <h1 className="page-title">AI Insights</h1>
        <EmptyState
          title="Nothing to analyse yet"
          message="Add expenses (or load demo data from Profile) and your insights will appear."
          action={<Link to="/expenses" className="btn btn-primary">Go to Expenses</Link>}
        />
      </div>
    );
  }

  const earned = badges.filter((b) => b.earned).length;

  return (
    <div>
      <h1 className="page-title">AI Insights</h1>
      <p className="muted note">
        Insights come from transparent rules applied to your own data. No external AI service is used.
      </p>

      <div className="dash-grid">
        <section className="panel">
          <h2>Financial health score</h2>
          {health.score === null ? (
            <p className="muted">
              Set a <Link to="/budget" style={{ color: "var(--accent-text, var(--accent))" }}>budget</Link>,
              add your monthly income in <Link to="/profile" style={{ color: "var(--accent-text, var(--accent))" }}>Profile</Link>,
              or log expenses in two months to get a score.
            </p>
          ) : (
            <>
              <div className="score-layout">
                <ScoreRing score={health.score} label={health.label} />
                <div className="score-parts">
                  {health.parts.map((p) => (
                    <div key={p.key}>
                      <div className="score-part-top">
                        <span>{p.label}</span>
                        <span className="muted">{Math.round(p.score)} / {p.max}</span>
                      </div>
                      <div className="bar">
                        <div className="bar-fill bar-ok" style={{ width: `${(p.score / p.max) * 100}%` }} />
                      </div>
                      <p className="muted small" style={{ marginTop: 4 }}>{p.note}</p>
                    </div>
                  ))}
                </div>
              </div>
              <details className="explain">
                <summary>How is this calculated?</summary>
                <ul>
                  <li><strong>Budget adherence (40):</strong> each budget this month counts fully when under 80% used, half between 80% and 100%, and zero when exceeded.</li>
                  <li><strong>Savings rate (30):</strong> full points when 20% or more of your monthly income is unspent. Needs income in Profile.</li>
                  <li><strong>Spending trend (30):</strong> compares this month so far with last month at the same day. Full points at 10% lower or better, zero at 30% higher.</li>
                  <li>Parts without data are left out and the score is rescaled to 100.</li>
                  <li>This is a simple rule of thumb made for this project. It is not a credit score or financial advice.</li>
                </ul>
              </details>
            </>
          )}
        </section>

        <section className="panel">
          <h2>Spending insights</h2>
          {insights.length === 0 ? (
            <p className="muted">Add a few expenses this month to see insights.</p>
          ) : (
            <ul className="insight-list">
              {insights.map((i) => <InsightCard key={i.id} type={i.type} title={i.title} text={i.text} />)}
            </ul>
          )}
        </section>
      </div>

      <div className="dash-grid" style={{ marginTop: 14 }}>
        <section className="panel">
          <h2>Recurring payments</h2>
          {recurring.length === 0 ? (
            <p className="muted">
              A merchant shows up here when it appears in 3 or more months with a similar amount.
            </p>
          ) : (
            <>
              {recurring.map((r) => (
                <div className="rec-row" key={r.merchant}>
                  <div>
                    <p>{r.merchant}</p>
                    <p className="muted small">{r.category} · seen in {r.months} months</p>
                  </div>
                  <strong>{fmt(r.amount)}</strong>
                </div>
              ))}
              <p className="muted small" style={{ marginTop: 10 }}>
                About {fmt(recurring.reduce((s, r) => s + r.amount, 0))} a month in total.
              </p>
            </>
          )}
        </section>

        <section className="panel">
          <h2>Savings tip</h2>
          {tip ? (
            <p><strong>{tip.category}:</strong> <span className="muted">{tip.text}</span></p>
          ) : (
            <p className="muted">Add expenses to get a tip.</p>
          )}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 14 }}>
        <h2>Badges ({earned} of {badges.length} earned)</h2>
        <BadgeGrid badges={badges} />
        <p className="muted small" style={{ marginTop: 12 }}>
          Badges are worked out from your current data, so they can't be awarded twice.
          Deleting data can lock a badge again.
        </p>
      </section>
    </div>
  );
}