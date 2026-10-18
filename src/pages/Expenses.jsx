import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { CATEGORIES } from "../utils/categorizeExpense";
import { formatCurrency } from "../utils/format";
import { demoExpenses } from "../data/demoExpenses";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ExpenseForm from "../components/ExpenseForm";
import "../components/ui.css";
import "../components/forms.css";
import "./Expenses.css";

export default function Expenses() {
  const { expenses, setExpenses, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? "INR";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("date-desc");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenses.filter(
      (e) =>
        (category === "All" || e.category === category) &&
        (!q || e.title.toLowerCase().includes(q) || (e.merchant || "").toLowerCase().includes(q))
    );
    const [key, dir] = sort.split("-");
    list.sort((a, b) => {
      const cmp = key === "date" ? a.date.localeCompare(b.date) : a.amount - b.amount;
      return dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [expenses, search, category, sort]);

  const total = visible.reduce((s, e) => s + e.amount, 0);

  function openAdd() { setEditing(null); setFormOpen(true); }
  function openEdit(exp) { setEditing(exp); setFormOpen(true); }

  function handleSubmit(data) {
    if (editing) {
      updateExpense(editing.id, data);
      toast("Expense updated");
    } else {
      addExpense(data);
      toast("Expense added");
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    deleteExpense(deleting.id);
    setDeleting(null);
    toast("Expense deleted");
  }

  function loadDemo() {
    setExpenses(demoExpenses());
    toast("Demo data loaded");
  }

  return (
    <div>
      <div className="page-head">
        <h1>Expenses</h1>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add expense
        </button>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          message="Add your first expense, or load sample data to explore the app."
          action={
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={openAdd}>Add expense</button>
              <button className="btn btn-ghost" onClick={loadDemo}>Load demo data</button>
            </div>
          }
        />
      ) : (
        <>
          <div className="filters">
            <div className="search">
              <Search size={16} />
              <input placeholder="Search title or merchant"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
          </div>

          <p className="muted summary">
            {visible.length} expense{visible.length !== 1 && "s"} · {formatCurrency(total, currency)}
          </p>

          {visible.length === 0 ? (
            <EmptyState title="No matches" message="Try a different search or filter." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th><th>Title</th><th>Merchant</th>
                    <th>Category</th><th className="num">Amount</th><th />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((e) => (
                    <tr key={e.id}>
                      <td>{e.date}</td>
                      <td>{e.title}</td>
                      <td className="muted">{e.merchant || "—"}</td>
                      <td><span className="pill">{e.category}</span></td>
                      <td className="num">{formatCurrency(e.amount, currency)}</td>
                      <td className="row-actions">
                        <button className="icon-btn" aria-label="Edit" onClick={() => openEdit(e)}>
                          <Pencil size={16} />
                        </button>
                        <button className="icon-btn" aria-label="Delete" onClick={() => setDeleting(e)}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal open={formOpen} title={editing ? "Edit expense" : "Add expense"}
             onClose={() => setFormOpen(false)}>
        {formOpen && (
          <ExpenseForm initial={editing} onSubmit={handleSubmit}
                       onCancel={() => setFormOpen(false)} />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        message={deleting ? `Delete "${deleting.title}" (${formatCurrency(deleting.amount, currency)})?` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}