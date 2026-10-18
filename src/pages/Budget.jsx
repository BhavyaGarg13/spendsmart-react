import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Copy } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { useBudgets } from "../context/BudgetContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { CATEGORIES } from "../utils/categorizeExpense";
import { OVERALL, budgetStatus } from "../utils/budget";
import { daysLeftInMonth, formatCurrency, monthKey, monthLabel, shiftMonth, today } from "../utils/format";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";
import BudgetForm from "../components/BudgetForm";
import BudgetAlert from "../components/BudgetAlert";
import { Wallet, AlertTriangle, ShieldCheck } from "lucide-react";
import "../components/ui.css";
import "../components/budget.css";
import "./Expenses.css";

export default function Budget() {
  const { expenses } = useExpenses();
  const { budgets, saveBudget, deleteBudget, copyFromMonth } = useBudgets();
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? "INR";

  const [month, setMonth] = useState(monthKey(today()));
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const items = useMemo(() => budgetStatus(budgets, expenses, month), [budgets, expenses, month]);

  const usedCategories = new Set(items.map((b) => b.category));
  const available = [OVERALL, ...CATEGORIES].filter((c) => !usedCategories.has(c));
  const daysLeft = daysLeftInMonth(month);

  const atRisk = items.filter((b) => b.status === "warn").length;
  const exceeded = items.filter((b) => b.status === "over").length;
  const monthSpent = expenses
    .filter((e) => monthKey(e.date) === month)
    .reduce((s, e) => s + e.amount, 0);

  function handleSubmit({ category, limit }) {
    saveBudget({ month, category, limit });
    toast(editing ? "Budget updated" : "Budget set");
    setFormOpen(false);
  }

  function handleCopy() {
    const added = copyFromMonth(shiftMonth(month, -1), month);
    toast(added ? `Copied ${added} budget${added > 1 ? "s" : ""}` : "Nothing to copy from last month", added ? "success" : "error");
  }

  return (
    <div>
      <div className="page-head">
        <h1>Budget</h1>
        <div className="budget-tools">
          <button className="btn btn-ghost" onClick={handleCopy}>
            <Copy size={16} /> Copy last month
          </button>
          <button
            className="btn btn-primary"
            disabled={available.length === 0}
            onClick={() => { setEditing(null); setFormOpen(true); }}
          >
            <Plus size={16} /> Set budget
          </button>
        </div>
      </div>

      <div className="month-nav" style={{ marginBottom: 16 }}>
        <button className="icon-btn" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
          <ChevronLeft size={20} />
        </button>
        <strong>{monthLabel(month)}</strong>
        <button className="icon-btn" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 20 }}>
        <StatCard label="Spent this month" icon={Wallet} value={formatCurrency(monthSpent, currency)} />
        <StatCard label="Budgets at risk (80%+)" icon={AlertTriangle} tone="danger" value={atRisk} />
        <StatCard label="Budgets exceeded" icon={ShieldCheck} tone="green" value={exceeded} />
      </div>

      <BudgetAlert items={items.filter((b) => b.status !== "ok")} currency={currency} />

      {items.length === 0 ? (
        <EmptyState
          title="No budgets for this month"
          message="Set a limit for a category, or for your overall spending, to track it here."
        />
      ) : (
        <div className="budget-list">
          {items.map((b) => {
            const perDay = daysLeft > 0 && b.remaining > 0 ? b.remaining / daysLeft : null;
            return (
              <div className="budget-item" key={b.id}>
                <div className="budget-top">
                  <h3>{b.category === OVERALL ? "Overall spending" : b.category}</h3>
                  <div className="budget-actions">
                    <button className="icon-btn" aria-label="Edit budget"
                      onClick={() => { setEditing(b); setFormOpen(true); }}>
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn" aria-label="Delete budget" onClick={() => setDeleting(b)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="bar" role="progressbar" aria-valuenow={Math.round(b.pct)} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`bar-fill bar-${b.status}`} style={{ width: `${Math.min(b.pct, 100)}%` }} />
                </div>

                <div className="budget-meta">
                  <span>
                    {formatCurrency(b.spent, currency)} of {formatCurrency(b.limit, currency)} ({Math.round(b.pct)}%)
                  </span>
                  <span className={b.status === "over" ? "text-over" : "muted"}>
                    {b.status === "over"
                      ? `Over by ${formatCurrency(-b.remaining, currency)}`
                      : `${formatCurrency(b.remaining, currency)} left${perDay ? ` · about ${formatCurrency(perDay, currency)}/day for ${daysLeft} more days` : ""}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} title={editing ? "Edit budget" : "Set budget"} onClose={() => setFormOpen(false)}>
        {formOpen && (
          <BudgetForm
            initial={editing}
            categories={available}
            onSubmit={handleSubmit}
            onCancel={() => setFormOpen(false)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        message={deleting ? `Delete the ${deleting.category === OVERALL ? "overall" : deleting.category} budget for ${monthLabel(month)}?` : ""}
        onConfirm={() => { deleteBudget(deleting.id); setDeleting(null); toast("Budget deleted"); }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}