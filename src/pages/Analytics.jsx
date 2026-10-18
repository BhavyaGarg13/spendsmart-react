import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import { Download, FileText, TrendingUp, CalendarDays, Receipt } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useActivity } from "../hooks/useActivity";
import { formatCurrency, monthKey, monthLabel, prevMonthKey } from "../utils/format";
import { categoryTotals, lastMonths, monthlyTotals, shortMonth, topMerchants } from "../utils/analytics";
import { downloadExpensesCsv } from "../utils/exportCsv";
import { downloadReportPdf } from "../utils/exportPdf";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import "../components/ui.css";
import "../components/budget.css";
import "../components/insights.css";
import "./Expenses.css";
import "./Dashboard.css";

export default function Analytics() {
  const { expenses } = useExpenses();
  const { user } = useAuth();
  const toast = useToast();
  const [, markActivity] = useActivity();
  const currency = user?.currency ?? "INR";

  const months = useMemo(() => lastMonths(6), []);
  const [month, setMonth] = useState(months[months.length - 1]);
  const prev = prevMonthKey(month);

  const totals = useMemo(() => monthlyTotals(expenses, months), [expenses, months]);
  const cur = useMemo(() => categoryTotals(expenses, month), [expenses, month]);
  const before = useMemo(() => categoryTotals(expenses, prev), [expenses, prev]);
  const cats = useMemo(
    () =>
      [...new Set([...Object.keys(cur), ...Object.keys(before)])].sort(
        (a, b) => (cur[b] ?? 0) - (cur[a] ?? 0) || (before[b] ?? 0) - (before[a] ?? 0)
      ),
    [cur, before]
  );
  const merchants = useMemo(() => topMerchants(expenses, months), [expenses, months]);

  if (expenses.length === 0) {
    return (
      <div>
        <h1 className="page-title">Analytics</h1>
        <EmptyState
          title="No data to analyse yet"
          message="Add some expenses and your trends will appear here."
          action={<Link to="/expenses" className="btn btn-primary">Go to Expenses</Link>}
        />
      </div>
    );
  }

  const money = (v) => formatCurrency(v, currency);
  const active = totals.filter((t) => t > 0);
  const avg = active.length ? active.reduce((s, v) => s + v, 0) / active.length : 0;
  const peak = totals.indexOf(Math.max(...totals));
  const monthCount = expenses.filter((e) => monthKey(e.date) === month).length;
  const maxMerchant = merchants[0]?.total || 1;

  const options = (legend) => ({
    maintainAspectRatio: false,
    plugins: {
      legend: { display: legend },
      tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${money(c.parsed.y)}` } },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { callback: (v) => (v >= 1000 ? `${v / 1000}k` : v) } },
    },
  });

  const trendData = {
    labels: months.map(shortMonth),
    datasets: [{
      label: "Spent",
      data: totals,
      backgroundColor: months.map((m) => (m === month ? "#22d3ee" : "rgba(138,155,184,0.45)")),
      borderRadius: 6,
    }],
  };
  const compareData = {
    labels: cats,
    datasets: [
      { label: monthLabel(prev), data: cats.map((c) => before[c] ?? 0), backgroundColor: "rgba(138,155,184,0.55)", borderRadius: 4 },
      { label: monthLabel(month), data: cats.map((c) => cur[c] ?? 0), backgroundColor: "#22d3ee", borderRadius: 4 },
    ],
  };

  function exportCsv() {
    downloadExpensesCsv(expenses);
    markActivity("exported");
    toast("CSV downloaded");
  }
  async function exportPdf() {
    try {
      await downloadReportPdf({ expenses, userName: user.name, month });
      markActivity("exported");
      toast("PDF downloaded");
    } catch (err) {
      console.error(err);
      toast("Could not create the PDF", "error");
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Analytics</h1>
        <div className="report-tools">
          <select aria-label="Month to analyse" value={month} onChange={(e) => setMonth(e.target.value)}>
            {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
          <button className="btn btn-ghost" onClick={exportCsv}><Download size={14} /> CSV (all)</button>
          <button className="btn btn-primary" onClick={exportPdf}><FileText size={14} /> PDF report</button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Average per active month" icon={TrendingUp} value={money(avg)} />
        <StatCard label="Highest of last 6 months" icon={CalendarDays} tone="danger"
          value={money(totals[peak])} hint={monthLabel(months[peak])} />
        <StatCard label={`Transactions in ${shortMonth(month)}`} icon={Receipt} tone="green" value={monthCount} />
      </div>

      <div className="dash-grid">
        <section className="panel">
          <h2>Monthly spending (last 6 months)</h2>
          <div className="chart-box">
            <Bar data={trendData} options={options(false)} role="img"
              aria-label="Bar chart of total spending for each of the last six months" />
          </div>
        </section>

        <section className="panel">
          <h2>Categories: {shortMonth(prev)} vs {shortMonth(month)}</h2>
          <div className="chart-box">
            <Bar data={compareData} options={options(true)} role="img"
              aria-label="Grouped bar chart comparing category spending between two months" />
          </div>
        </section>
      </div>

      <section className="panel" style={{ marginTop: 14 }}>
        <h2>Top merchants (last 6 months)</h2>
        {merchants.length === 0 ? (
          <p className="muted">Add a merchant name to your expenses to see this list.</p>
        ) : (
          merchants.map((m) => (
            <div className="merchant-row" key={m.name}>
              <span>{m.name} <span className="muted small">· {m.count} payment{m.count > 1 ? "s" : ""}</span></span>
              <strong>{money(m.total)}</strong>
              <div className="bar"><div className="bar-fill bar-ok" style={{ width: `${(m.total / maxMerchant) * 100}%` }} /></div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}