import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Users, Receipt, ArrowLeftRight } from "lucide-react";
import { useGroups } from "../context/GroupContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { settleGroup } from "../utils/settlement";
import { formatCurrency, today } from "../utils/format";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import "../components/ui.css";
import "../components/groups.css";
import "./Dashboard.css";

export default function Settlement() {
  const { groups, sharedExpenses, addSharedExpense } = useGroups();
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? "INR";
  const [selectedId, setSelectedId] = useState(null);

  const group = groups.find((g) => g.id === selectedId) ?? groups[0] ?? null;

  const { expenses, balances, transfers, totalSpent } = useMemo(() => {
    if (!group) return { expenses: [], balances: {}, transfers: [], totalSpent: 0 };
    const exp = sharedExpenses.filter((e) => e.groupId === group.id);
    const result = settleGroup(group.members.map((m) => m.id), exp);
    return {
      expenses: exp,
      ...result,
      totalSpent: exp.filter((e) => !e.isSettlement).reduce((s, e) => s + e.amount, 0),
    };
  }, [group, sharedExpenses]);

  if (!group) {
    return (
      <div>
        <h1 className="page-title">Settlement</h1>
        <EmptyState
          title="No groups to settle"
          message="Create a group and add shared expenses first."
          action={<Link to="/groups" className="btn btn-primary">Go to Groups</Link>}
        />
      </div>
    );
  }

  const nameOf = (id) => group.members.find((m) => m.id === id)?.name ?? "Unknown";
  const checkSum = Object.values(balances).reduce((s, v) => s + Math.round(v * 100), 0);

  function markPaid(t) {
    addSharedExpense(group.id, {
      description: `Settlement: ${nameOf(t.from)} paid ${nameOf(t.to)}`,
      amount: t.amount,
      date: today(),
      paidBy: t.from,
      splitType: "equal",
      participantIds: [t.to],
      isSettlement: true,
    });
    toast("Payment recorded");
  }

  return (
    <div>
      <div className="page-head">
        <h1>Settlement</h1>
        <select
          value={group.id}
          onChange={(e) => setSelectedId(e.target.value)}
          style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", font: "inherit" }}
        >
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      <div className="stat-grid">
        <StatCard label="Total group spending" icon={Receipt} value={formatCurrency(totalSpent, currency)} />
        <StatCard label="Members" icon={Users} tone="green" value={group.members.length} />
        <StatCard label="Payments needed" icon={ArrowLeftRight} tone="danger" value={transfers.length} />
      </div>

      <div className="dash-grid">
        <section className="panel">
          <h3>Net balances</h3>
          {expenses.length === 0 ? (
            <p className="muted">No expenses yet, so everyone is even.</p>
          ) : (
            <>
              <ul className="balance-list">
                {group.members.map((m) => {
                  const b = balances[m.id] ?? 0;
                  return (
                    <li key={m.id}>
                      <span>{m.name}{m.id === user.id ? " (you)" : ""}</span>
                      <span className={b > 0 ? "pos" : b < 0 ? "neg" : "muted"}>
                        {b > 0 ? `gets back ${formatCurrency(b, currency)}`
                          : b < 0 ? `owes ${formatCurrency(-b, currency)}`
                          : "settled up"}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className={`check-line ${checkSum === 0 ? "pos" : "neg"}`}>
                Balance check: net total is {formatCurrency(checkSum / 100, currency)}
                {checkSum === 0 ? " ✓" : " (should be 0)"}
              </p>
            </>
          )}
        </section>

        <section className="panel">
          <h3>Suggested payments</h3>
          {transfers.length === 0 ? (
            <p className="muted">
              {expenses.length === 0 ? "Nothing to settle yet." : "All settled. Nobody owes anything."}
            </p>
          ) : (
            <ul className="transfer-list">
              {transfers.map((t, i) => (
                <li key={`${t.from}-${t.to}-${i}`}>
                  <span className="transfer-text">
                    <strong>{nameOf(t.from)}</strong> <ArrowRight size={14} style={{ verticalAlign: "middle" }} />{" "}
                    <strong>{nameOf(t.to)}</strong>
                    <br />
                    <span className="muted small">{formatCurrency(t.amount, currency)}</span>
                  </span>
                  <button className="btn btn-ghost" onClick={() => markPaid(t)}>Mark as paid</button>
                </li>
              ))}
            </ul>
          )}
          {transfers.length > 0 && (
            <p className="muted small" style={{ marginTop: 12 }}>
              Calculated with a greedy method, which gives a low number of payments.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}