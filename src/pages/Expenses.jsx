
import { useCallback, useMemo, useState } from "react";
import { Pencil, Plus, Receipt, Search, Trash2 } from "lucide-react";

import {
  PageHeader,
  Panel,
  Modal,
  ConfirmDialog,
  EmptyState,
  Field,
  SelectField,
} from "../components/UI";

import {
  useAuth,
  useExpenses,
  useToast,
} from "../context/AppContext";

import {
  CATEGORIES,
  categorizeExpense,
} from "../utils/categorizeExpense";

import {
  formatCurrency,
  today,
} from "../utils/format";

import useDebounce from "../hooks/useDebounce";

const methods = ["UPI", "Card", "Cash", "Net Banking"];

function ExpenseForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      amount: "",
      date: today(),
      merchant: "",
      category: "Other",
      paymentMethod: "UPI",
    }
  );

  const [errors, setErrors] = useState({});
  const [manual, setManual] = useState(Boolean(initial));

  const update = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === "merchant" && !manual
        ? { category: categorizeExpense(value) }
        : {}),
    }));

    setErrors((x) => ({
      ...x,
      [name]: "",
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};

    if (!form.title.trim()) {
      next.title = "Title is required";
    }

    if (!(Number(form.amount) > 0)) {
      next.amount = "Amount must be greater than zero";
    }

    if (!form.date) {
      next.date = "Date is required";
    }

    if (form.date > today()) {
      next.date = "Date cannot be in the future";
    }

    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    onSave({
      ...form,
      title: form.title.trim(),
      merchant: form.merchant.trim(),
      amount: Number(form.amount),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field
        label="Title"
        name="title"
        value={form.title}
        onChange={update}
        autoFocus
        error={errors.title}
        placeholder="Dinner with friends"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={update}
          error={errors.amount}
          placeholder="850"
        />

        <Field
          label="Date"
          name="date"
          type="date"
          max={today()}
          value={form.date}
          onChange={update}
          error={errors.date}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Merchant"
          name="merchant"
          value={form.merchant}
          onChange={update}
          placeholder="Zomato"
        />

        <SelectField
          label="Category"
          name="category"
          value={form.category}
          onChange={(e) => {
            setManual(true);
            update(e);
          }}
        >
          <option value="Other">Other</option>

          {CATEGORIES.filter((x) => x !== "Other").map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
      </div>

      <SelectField
        label="Payment method"
        name="paymentMethod"
        value={form.paymentMethod}
        onChange={update}
      >
        {methods.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </SelectField>

      <div className="flex justify-end gap-2 pt-2">
        <button
          className="btn btn-ghost"
          type="button"
          onClick={onClose}
        >
          Cancel
        </button>

        <button
          className="btn btn-primary"
          type="submit"
        >
          {initial ? "Save changes" : "Add expense"}
        </button>
      </div>
    </form>
  );
}

export default function Expenses() {
  const { currentUser } = useAuth();

  const {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    loadDemo,
  } = useExpenses();

  const { toast } = useToast();

  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [mode, setMode] = useState("pages");
  const [page, setPage] = useState(1);

  const debounced = useDebounce(search);

  const PAGE = 10;

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase();

    const rows = expenses.filter(
      (e) =>
        (!q || `${e.title} ${e.merchant}`.toLowerCase().includes(q)) &&
        (category === "All" || e.category === category)
    );

    return rows.sort((a, b) =>
      sort === "oldest"
        ? a.date.localeCompare(b.date)
        : sort === "high"
          ? b.amount - a.amount
          : sort === "low"
            ? a.amount - b.amount
            : b.date.localeCompare(a.date)
    );
  }, [expenses, debounced, category, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE)
  );

  const visible =
    mode === "pages"
      ? filtered.slice((page - 1) * PAGE, page * PAGE)
      : filtered.slice(0, 10);

  const remove = (id) => {
    deleteExpense(id);
    setConfirm(null);
    toast("Expense deleted");
  };

  const save = (form) => {
    modal?.id
      ? updateExpense(modal.id, form)
      : addExpense(form);

    setModal(null);

    toast(
      modal?.id
        ? "Expense updated"
        : "Expense added"
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Personal ledger"
        title="Expenses"
        description="Capture the payment once. Let the patterns do the sorting."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => setModal({})}
          >
            <Plus size={17} />
            Add expense
          </button>
        }
      />

      <Panel
        title="Find a transaction"
        description="Search title or merchant, then choose the view that fits your flow."
      >
        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <label className="relative block text-sm font-medium">
            <span className="sr-only">Search expenses</span>

            <Search
              size={17}
              className="absolute left-3 top-3 text-muted"
            />

            <input
              className="w-full pl-10"
              aria-label="Search expenses"
              placeholder="Search title or merchant"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option>All</option>

            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select
            aria-label="Sort expenses"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="high">Highest amount</option>
            <option value="low">Lowest amount</option>
          </select>

          <select
            aria-label="List style"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(1);
            }}
          >
            <option value="pages">Pages</option>
            <option value="infinite">Infinite scroll</option>
          </select>
        </div>
      </Panel>

      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <p>
          {expenses.length} expenses ·{" "}
          {formatCurrency(
            expenses.reduce(
              (s, e) => s + Number(e.amount || 0),
              0
            ),
            currentUser.currency
          )}{" "}
          total · showing {visible.length}
        </p>

        {mode === "pages" && (
          <div className="flex items-center gap-2">
            <button
              className="btn btn-ghost px-3 py-1.5"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              className="btn btn-ghost px-3 py-1.5"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Receipt}
            title={
              expenses.length
                ? "No matches"
                : "No expenses yet"
            }
            message={
              expenses.length
                ? "Try a different search or filter."
                : "Start with a payment, or load the demo account data."
            }
            action={
              !expenses.length && (
                <div className="flex gap-2">
                  <button
                    className="btn btn-primary"
                    onClick={() => setModal({})}
                  >
                    Add expense
                  </button>

                  <button
                    className="btn btn-ghost"
                    onClick={() => {
                      loadDemo();
                      toast("Demo expenses loaded");
                    }}
                  >
                    Load demo data
                  </button>
                </div>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-card border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="p-4">
                    Transaction
                  </th>

                  <th scope="col" className="p-4">
                    Date
                  </th>

                  <th scope="col" className="p-4">
                    Category
                  </th>

                  <th scope="col" className="p-4 text-right">
                    Amount
                  </th>

                  <th scope="col" className="p-4 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {visible.map((e) => (
                  <tr
                    key={e.id}
                    className="hover:bg-surface-2"
                  >
                    <td className="p-4">
                      <p className="font-medium">
                        {e.title}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {e.merchant || "No merchant"} · {e.paymentMethod}
                      </p>
                    </td>

                    <td className="p-4 text-muted">
                      {e.date}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs text-brand-text">
                        {e.category}
                      </span>
                    </td>

                    <td className="p-4 text-right font-semibold">
                      {formatCurrency(
                        e.amount,
                        currentUser.currency
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <button
                          className="icon-btn"
                          aria-label={`Edit ${e.title}`}
                          onClick={() => setModal(e)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="icon-btn text-danger"
                          aria-label={`Delete ${e.title}`}
                          onClick={() => setConfirm(e)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {mode === "infinite" &&
            filtered.length > visible.length && (
              <div className="p-4 text-center">
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setPage((p) => p + 1);
                  }}
                >
                  Show more ({filtered.length - visible.length} left)
                </button>
              </div>
            )}
        </div>
      )}

      {modal && (
        <Modal
          title={
            modal.id
              ? "Edit expense"
              : "Add expense"
          }
          onClose={() => setModal(null)}
        >
          <ExpenseForm
            initial={modal.id ? modal : undefined}
            onClose={() => setModal(null)}
            onSave={save}
          />
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete expense?"
          message={`This will remove “${confirm.title}” from your ledger.`}
          onClose={() => setConfirm(null)}
          onConfirm={() => remove(confirm.id)}
        />
      )}
    </div>
  );
}
