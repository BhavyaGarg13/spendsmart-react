import { useMemo, useState } from "react";
import { Plus, Trash2, X, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { useGroups } from "../context/GroupContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/format";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import GroupForm from "../components/GroupForm";
import SharedExpenseForm from "../components/SharedExpenseForm";
import "../components/ui.css";
import "../components/groups.css";
import "./Expenses.css";
import "./Dashboard.css";

export default function Groups() {
  const {
    groups, sharedExpenses, createGroup, deleteGroup, addMember, removeMember,
    addSharedExpense, deleteSharedExpense, loadDemoGroup,
  } = useGroups();
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? "INR";

  const [selectedId, setSelectedId] = useState(null);
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [newMember, setNewMember] = useState("");
  const [deletingGroup, setDeletingGroup] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);

  const selected = groups.find((g) => g.id === selectedId) ?? groups[0] ?? null;

  const expenses = useMemo(
    () =>
      selected
        ? sharedExpenses
            .filter((e) => e.groupId === selected.id)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [sharedExpenses, selected]
  );

  const nameOf = (id) => selected?.members.find((m) => m.id === id)?.name ?? "Unknown";
  const totalFor = (groupId) =>
    sharedExpenses
      .filter((e) => e.groupId === groupId && !e.isSettlement)
      .reduce((s, e) => s + e.amount, 0);

  function handleCreate(name, others) {
    const id = createGroup(name, others);
    setSelectedId(id);
    setGroupFormOpen(false);
    toast("Group created");
  }

  function handleAddMember(e) {
    e.preventDefault();
    const res = addMember(selected.id, newMember);
    if (!res.ok) return toast(res.error, "error");
    setNewMember("");
    toast("Member added");
  }

  function handleRemoveMember(id) {
    const res = removeMember(selected.id, id);
    if (!res.ok) toast(res.error, "error");
  }

  function splitText(e) {
    if (e.isSettlement) return "";
    return e.splitType === "custom"
      ? "Custom split"
      : `Split equally among ${e.participantIds.length}`;
  }

  if (groups.length === 0) {
    return (
      <div>
        <h1 className="page-title">Groups</h1>
        <EmptyState
          title="No groups yet"
          message="Create a group to split shared expenses with friends, roommates or a team."
          action={
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={() => setGroupFormOpen(true)}>Create group</button>
              <button className="btn btn-ghost" onClick={() => { loadDemoGroup(); toast("Demo group loaded"); }}>
                Load demo group
              </button>
            </div>
          }
        />
        <Modal open={groupFormOpen} title="Create group" onClose={() => setGroupFormOpen(false)}>
          {groupFormOpen && <GroupForm onSubmit={handleCreate} onCancel={() => setGroupFormOpen(false)} />}
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h1>Groups</h1>
        <button className="btn btn-primary" onClick={() => setGroupFormOpen(true)}>
          <Plus size={16} /> New group
        </button>
      </div>

      <div className="group-cards">
        {groups.map((g) => (
          <button key={g.id} className={`group-card ${g.id === selected.id ? "active" : ""}`}
            onClick={() => setSelectedId(g.id)}>
            <h3>{g.name}</h3>
            <p className="muted small">
              {g.members.length} members · {formatCurrency(totalFor(g.id), currency)}
            </p>
          </button>
        ))}
      </div>

      <div className="stack">
        <section className="panel">
          <div className="panel-head">
            <h3>{selected.name}: members</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <Link to="/settlement" className="btn btn-ghost">View settlement</Link>
              <button className="btn btn-ghost" onClick={() => setDeletingGroup(selected)}>
                <Trash2 size={14} /> Delete group
              </button>
            </div>
          </div>

          <div className="members">
            {selected.members.map((m) => (
              <span className="member-chip" key={m.id}>
                {m.name}{m.id === user.id ? " (you)" : ""}
                {m.id !== user.id && (
                  <button aria-label={`Remove ${m.name}`} onClick={() => handleRemoveMember(m.id)}>
                    <X size={14} />
                  </button>
                )}
              </span>
            ))}
          </div>

          <form className="add-member" onSubmit={handleAddMember}>
            <input value={newMember} placeholder="Add a member by name"
              onChange={(e) => setNewMember(e.target.value)} autoFocus/>
            <button type="submit" className="btn btn-ghost"><UserPlus size={14} /> Add</button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Shared expenses</h3>
            <button className="btn btn-primary" onClick={() => setExpenseFormOpen(true)}>
              <Plus size={16} /> Add expense
            </button>
          </div>

          {expenses.length === 0 ? (
            <p className="muted">No expenses in this group yet.</p>
          ) : (
            <ul className="shared-list">
              {expenses.map((e) => (
                <li key={e.id}>
                  <div>
                    <p>
                      {e.description}
                      {e.isSettlement && <span className="badge">Settlement</span>}
                    </p>
                    <p className="muted small">
                      {e.date} · Paid by {nameOf(e.paidBy)}
                      {splitText(e) && ` · ${splitText(e)}`}
                    </p>
                  </div>
                  <div className="shared-right">
                    <strong>{formatCurrency(e.amount, currency)}</strong>
                    <button className="icon-btn" aria-label="Delete expense" onClick={() => setDeletingExpense(e)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal open={groupFormOpen} title="Create group" onClose={() => setGroupFormOpen(false)}>
        {groupFormOpen && <GroupForm onSubmit={handleCreate} onCancel={() => setGroupFormOpen(false)} />}
      </Modal>

      <Modal open={expenseFormOpen} title="Add shared expense" onClose={() => setExpenseFormOpen(false)}>
        {expenseFormOpen && (
          <SharedExpenseForm
            group={selected}
            currency={currency}
            onSubmit={(data) => { addSharedExpense(selected.id, data); setExpenseFormOpen(false); toast("Expense added"); }}
            onCancel={() => setExpenseFormOpen(false)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingGroup)}
        message={deletingGroup ? `Delete "${deletingGroup.name}" and all its expenses?` : ""}
        onConfirm={() => { deleteGroup(deletingGroup.id); setDeletingGroup(null); setSelectedId(null); toast("Group deleted"); }}
        onCancel={() => setDeletingGroup(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingExpense)}
        message={deletingExpense ? `Delete "${deletingExpense.description}"?` : ""}
        onConfirm={() => { deleteSharedExpense(deletingExpense.id); setDeletingExpense(null); toast("Expense deleted"); }}
        onCancel={() => setDeletingExpense(null)}
      />
    </div>
  );
}