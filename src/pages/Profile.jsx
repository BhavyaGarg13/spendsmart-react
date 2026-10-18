import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Moon, Download, RotateCcw, LogOut, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { useExpenses } from "../context/ExpenseContext";
import { useBudgets } from "../context/BudgetContext";
import { useGroups } from "../context/GroupContext";
import { demoExpenses } from "../data/demoExpenses";
import { demoBudgets } from "../data/demoBudgets";
import { downloadExpensesCsv, downloadFile } from "../utils/exportCsv";
import { today } from "../utils/format";
import ConfirmDialog from "../components/ConfirmDialog";
import "../components/ui.css";
import "../components/forms.css";
import "./Dashboard.css";
import "./Profile.css";
import { useActivity } from "../hooks/useActivity";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CURRENCIES = [
  { code: "INR", label: "Indian Rupee (₹)" },
  { code: "USD", label: "US Dollar ($)" },
  { code: "EUR", label: "Euro (€)" },
  { code: "GBP", label: "British Pound (£)" },
];

const DIALOGS = {
  reset: {
    title: "Delete all your data?",
    message:
      "This permanently deletes your expenses, budgets, groups and shared expenses. Your account stays.",
    confirmText: "Delete all data",
  },
  demo: {
    title: "Replace with demo data?",
    message:
      "This replaces your current expenses, budgets and groups with sample data.",
    confirmText: "Replace with demo data",
  },
  delete: {
    title: "Delete your account?",
    message:
      "This permanently deletes your account and all of its data. This cannot be undone.",
    confirmText: "Delete account",
  },
};

export default function Profile() {
  const { user, updateProfile, changePassword, logout, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const { expenses, setExpenses } = useExpenses();
  const { budgets, setBudgets } = useBudgets();
  const { groups, sharedExpenses, resetGroups, loadDemoGroup, markActivity } = useGroups();

  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    income: user.monthlyIncome ? String(user.monthlyIncome) : "",
  });
  const [errors, setErrors] = useState({});
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pending, setPending] = useState(null);

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hasData = expenses.length + budgets.length + groups.length > 0;

  function saveProfile(e) {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Name is required";
    const email = form.email.trim();
    if (!email) er.email = "Email is required";
    else if (!EMAIL_RE.test(email)) er.email = "Enter a valid email";
    const income = form.income === "" ? 0 : Number(form.income);
    if (Number.isNaN(income) || income < 0) er.income = "Enter 0 or a positive amount";
    setErrors(er);
    if (Object.keys(er).length) return;

    const res = updateProfile({ name: form.name.trim(), email, monthlyIncome: income });
    if (!res.ok) return setErrors({ email: res.error });
    toast("Profile updated");
  }

  function savePassword(e) {
    e.preventDefault();
    const er = {};
    if (!pw.current) er.current = "Enter your current password";
    if (!pw.next) er.next = "Enter a new password";
    else if (pw.next.length < 6) er.next = "Use at least 6 characters";
    if (pw.confirm !== pw.next) er.confirm = "Passwords do not match";
    setPwErrors(er);
    if (Object.keys(er).length) return;

    const res = changePassword(pw.current, pw.next);
    if (!res.ok) return setPwErrors({ current: res.error });
    setPw({ current: "", next: "", confirm: "" });
    toast("Password changed");
  }

  function changeCurrency(code) {
    updateProfile({ currency: code });
    toast(`Currency set to ${code}`);
  }

  function downloadBackup() {
    const safeUser = { ...user };
    delete safeUser.password;
    downloadFile(
      `spendsmart-backup-${today()}.json`,
      JSON.stringify(
        { exportedAt: new Date().toISOString(), user: safeUser, expenses, budgets, groups, sharedExpenses },
        null,
        2
      ),
      "application/json"
    );
    toast("Backup downloaded");
  }

  function run(kind) {
    if (kind === "reset") {
      setExpenses([]);
      setBudgets([]);
      resetGroups();
      toast("Your data was deleted");
    } else if (kind === "demo") {
      setExpenses(demoExpenses());
      setBudgets(demoBudgets());
      resetGroups();
      loadDemoGroup();
      toast("Demo data loaded");
    } else if (kind === "delete") {
      deleteAccount();
      navigate("/auth");
      toast("Account deleted");
    }
    setPending(null);
  }

  function handleLogout() {
    logout();
    navigate("/auth");
  }

  const setField = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((x) => ({ ...x, [field]: undefined }));
  };
  const setPwField = (field) => (e) => {
    setPw((p) => ({ ...p, [field]: e.target.value }));
    setPwErrors((x) => ({ ...x, [field]: undefined }));
  };

  return (
    <div>
      <h1 className="page-title">Profile & Settings</h1>

      <div className="profile-grid">
        <section className="panel">
          <div className="profile-head">
            <div className="avatar" aria-hidden="true">{initials}</div>
            <div>
              <h3>{user.name}</h3>
              <p className="muted small">{user.email}</p>
            </div>
          </div>

          <form onSubmit={saveProfile} noValidate>
            <div className="field">
              <label htmlFor="p-name">Full name</label>
              <input id="p-name" value={form.name} onChange={setField("name")} />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="p-email">Email</label>
              <input id="p-email" type="email" value={form.email} onChange={setField("email")} />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
            <div className="field">
              <label htmlFor="p-income">Monthly income (optional)</label>
              <input id="p-income" type="number" min="0" step="1" value={form.income}
                onChange={setField("income")} />
              {errors.income && <p className="field-error">{errors.income}</p>}
            </div>
            <button type="submit" className="btn btn-primary">Save profile</button>
          </form>
        </section>

        <section className="panel">
          <h3>Preferences</h3>

          <div className="field">
            <label htmlFor="p-currency">Currency</label>
            <select id="p-currency" value={user.currency ?? "INR"}
              onChange={(e) => changeCurrency(e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
            <p className="muted small hint">
              This changes how amounts are displayed. It does not convert them.
            </p>
          </div>

          <div className="field">
            <label>Theme</label>
            <div className="seg">
              <button type="button" className={theme === "dark" ? "active" : ""}
                onClick={() => theme !== "dark" && toggleTheme()}>
                <Moon size={14} /> Dark
              </button>
              <button type="button" className={theme === "light" ? "active" : ""}
                onClick={() => theme !== "light" && toggleTheme()}>
                <Sun size={14} /> Light
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <h3>Change password</h3>
          <form onSubmit={savePassword} noValidate>
            <div className="field">
              <label htmlFor="pw-current">Current password</label>
              <input id="pw-current" type="password" autoComplete="current-password"
                value={pw.current} onChange={setPwField("current")} />
              {pwErrors.current && <p className="field-error">{pwErrors.current}</p>}
            </div>
            <div className="field">
              <label htmlFor="pw-next">New password</label>
              <input id="pw-next" type="password" autoComplete="new-password"
                value={pw.next} onChange={setPwField("next")} />
              {pwErrors.next && <p className="field-error">{pwErrors.next}</p>}
            </div>
            <div className="field">
              <label htmlFor="pw-confirm">Confirm new password</label>
              <input id="pw-confirm" type="password" autoComplete="new-password"
                value={pw.confirm} onChange={setPwField("confirm")} />
              {pwErrors.confirm && <p className="field-error">{pwErrors.confirm}</p>}
            </div>
            <button type="submit" className="btn btn-primary">Update password</button>
            <p className="muted small hint">
              Demo only: passwords are stored in this browser. A real server would hash them.
            </p>
          </form>
        </section>

        <section className="panel">
          <h3>Your data</h3>
          <div className="row-btns">
            <button className="btn btn-ghost" 
            disabled={expenses.length === 0}
            onClick={() => { 
              downloadExpensesCsv(expenses); 
              markActivity("exported");
              toast("CSV downloaded"); 
            }}
          >
              <Download size={14} /> Export expenses (CSV)
            </button>
            <button className="btn btn-ghost" onClick={downloadBackup}>
              <Download size={14} /> Full backup (JSON)
            </button>
          </div>
          <div className="row-btns" style={{ marginTop: 10 }}>
            <button className="btn btn-ghost"
              onClick={() => (hasData ? setPending("demo") : run("demo"))}>
              <RotateCcw size={14} /> Load demo data
            </button>
            <button className="btn btn-ghost" disabled={!hasData} onClick={() => setPending("reset")}>
              <Trash2 size={14} /> Delete my data
            </button>
          </div>
          <p className="muted small hint">
            Data is saved in this browser only. Clearing site data or using another browser removes it.
          </p>
        </section>

        <section className="panel danger-zone">
          <h3>Session</h3>
          <div className="row-btns">
            <button className="btn btn-ghost" onClick={handleLogout}>
              <LogOut size={14} /> Log out
            </button>
            <button className="btn btn-danger" onClick={() => setPending("delete")}>
              <Trash2 size={14} /> Delete account
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending ? DIALOGS[pending].title : ""}
        message={pending ? DIALOGS[pending].message : ""}
        confirmText={pending ? DIALOGS[pending].confirmText : "Confirm"}
        onConfirm={() => run(pending)}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}