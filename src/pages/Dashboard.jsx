import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { Wallet, CalendarDays, TrendingUp, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useExpenses } from "../context/ExpenseContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, monthKey, prevMonthKey, today } from "../utils/format";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import "../components/ui.css";
import "./Dashboard.css";
import { useBudgets } from "../context/BudgetContext";
import { budgetStatus } from "../utils/budget";
import BudgetAlert from "../components/BudgetAlert";
import ScoreRing from "../components/ScoreRing";
import { useInsights } from "../hooks/useInsights";

const COLORS = [
  "#22d3ee", "#34d399", "#fbbf24", "#f87171", "#a78bfa",
  "#60a5fa", "#f472b6", "#fb923c", "#94a3b8",
];

export default function Dashboard() {
  const { expenses } = useExpenses();
  const { user } = useAuth();
  const { health } = useInsights();
  const currency = user?.currency ?? "INR";

  const stats = useMemo(() => {
    const thisKey = monthKey(today());
    const lastKey = prevMonthKey(thisKey);
    const sum = (list) => list.reduce((s, e) => s + e.amount, 0);

    const thisMonth = expenses.filter((e) => monthKey(e.date) === thisKey);
    const lastMonth = expenses.filter((e) => monthKey(e.date) === lastKey);
    const thisTotal = sum(thisMonth);
    const lastTotal = sum(lastMonth);

    const byCategory = {};
    thisMonth.forEach((e) => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });
    const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

    const change = lastTotal > 0 ? ((thisTotal - lastTotal) / lastTotal) * 100 : null;
    const recent = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

    return { allTotal: sum(expenses), thisTotal, lastTotal, change, entries, recent };
  }, [expenses]);

  const { budgets } = useBudgets();
  const alerts = budgetStatus(budgets, expenses, monthKey(today())).filter((b) => b.status !== "ok");
  
  
if (expenses.length === 0) {
  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      <EmptyState
        title="No data yet"
        message="Add expenses to see your totals and charts."
        action={
          <Link to="/expenses" className="btn btn-primary">
            Go to Expenses
          </Link>
        }
      />

      <div className="dash-grid">
        <section className="panel">
          <h3>Financial health</h3>

          {health.score === null ? (
            <p className="muted">
              Set a budget or your monthly income to see your score.
            </p>
          ) : (
            <ScoreRing score={health.score} label={health.label} />
          )}
        </section>
      </div>
    </div>
  );
}


  const chartData = {
    labels: stats.entries.map(([c]) => c),
    datasets: [{
      data: stats.entries.map(([, v]) => v),
      backgroundColor: COLORS,
      borderWidth: 0,
    }],
  };

  const changeText =
    stats.change === null
      ? "No data for last month"
      : `${stats.change >= 0 ? "+" : ""}${stats.change.toFixed(0)}% vs last month`;

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      <div className="stat-grid">
        <StatCard label="Total spent (all time)" icon={Wallet}
          value={formatCurrency(stats.allTotal, currency)} />
        <StatCard label="This month" icon={CalendarDays} tone="green"
          value={formatCurrency(stats.thisTotal, currency)} hint={changeText} />
        <StatCard label="Last month" icon={TrendingUp}
          value={formatCurrency(stats.lastTotal, currency)} />
        <StatCard label="Top category (this month)" icon={Tag} tone="danger"
          value={stats.entries[0]?.[0] ?? "—"}
          hint={stats.entries[0] ? formatCurrency(stats.entries[0][1], currency) : ""} />
      </div>

      <div className="dash-grid">
        <section className="panel">
          <h3>Spending by category (this month)</h3>
          {stats.entries.length === 0 ? (
            <p className="muted">No expenses this month yet.</p>
          ) : (
            <div className="chart-box">
              <Doughnut data={chartData}
                options={{ maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }} />
            </div>
          )}
        </section>

        <section className="panel">
          <h3>Recent transactions</h3>
          <ul className="recent">
            {stats.recent.map((e) => (
              <li key={e.id}>
                <div>
                  <p>{e.title}</p>
                  <p className="muted small">{e.date} · {e.category}</p>
                </div>
                <strong>{formatCurrency(e.amount, currency)}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      
<section className="panel">
  <h3>Financial health</h3>

  {health.score === null ? (
    <p className="muted">
      Set a budget or your monthly income to see your score.
    </p>
  ) : (
    <ScoreRing score={health.score} label={health.label} />
  )}
</section>

    </div>
  );
}