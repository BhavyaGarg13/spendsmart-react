import { useState } from "react";
import { formatCurrency, today } from "../utils/format";
import "./ui.css";
import "./forms.css";
import "./groups.css";

const paise = (v) => Math.round((Number(v) || 0) * 100);

export default function SharedExpenseForm({ group, currency, onSubmit, onCancel }) {
  const members = group.members;
  const [form, setForm] = useState({
    description: "", amount: "", date: today(), paidBy: members[0].id, splitType: "equal",
  });
  const [participants, setParticipants] = useState(members.map((m) => m.id));
  const [shares, setShares] = useState({});
  const [errors, setErrors] = useState({});

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined, split: undefined }));
  };
  const toggle = (id) => {
    setParticipants((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
    setErrors((e) => ({ ...e, split: undefined }));
  };

  const amountPaise = paise(form.amount);
  const sharesPaise = members.reduce((s, m) => s + paise(shares[m.id]), 0);
  const gap = (amountPaise - sharesPaise) / 100;

  function handleSubmit(e) {
    e.preventDefault();
    const er = {};
    if (!form.description.trim()) er.description = "Description is required";
    if (!(Number(form.amount) > 0)) er.amount = "Enter an amount greater than 0";
    if (!form.date) er.date = "Date is required";
    else if (form.date > today()) er.date = "Date cannot be in the future";

    if (form.splitType === "equal") {
      if (participants.length < 1) er.split = "Select at least one person to split with";
    } else {
      if (Object.values(shares).some((v) => Number(v) < 0)) er.split = "Shares cannot be negative";
      else if (sharesPaise !== amountPaise)
        er.split = "Shares must add up exactly to the total amount";
      else if (sharesPaise === 0) er.split = "Enter at least one share";
    }
    setErrors(er);
    if (Object.keys(er).length) return;

    const base = {
      description: form.description.trim(),
      amount: Number(form.amount),
      date: form.date,
      paidBy: form.paidBy,
      splitType: form.splitType,
    };

    if (form.splitType === "equal") {
      onSubmit({ ...base, participantIds: participants });
    } else {
      const clean = {};
      members.forEach((m) => {
        const v = Number(shares[m.id]) || 0;
        if (v > 0) clean[m.id] = v;
      });
      onSubmit({ ...base, participantIds: Object.keys(clean), shares: clean });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="s-desc">Description</label>
        <input id="s-desc" value={form.description} placeholder="e.g. Hotel"
          onChange={(e) => set("description", e.target.value)} autoFocus/>
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="s-amount">Amount</label>
          <input id="s-amount" type="number" min="0" step="0.01" value={form.amount}
            onChange={(e) => set("amount", e.target.value)} autoFocus/>
          {errors.amount && <p className="field-error">{errors.amount}</p>}
        </div>
        <div className="field">
          <label htmlFor="s-date">Date</label>
          <input id="s-date" type="date" max={today()} value={form.date}
            onChange={(e) => set("date", e.target.value)} autoFocus/>
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="s-paid">Paid by</label>
        <select id="s-paid" value={form.paidBy} onChange={(e) => set("paidBy", e.target.value)}>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <div className="split-toggle">
        <button type="button" className={form.splitType === "equal" ? "active" : ""}
          onClick={() => set("splitType", "equal")}>Split equally</button>
        <button type="button" className={form.splitType === "custom" ? "active" : ""}
          onClick={() => set("splitType", "custom")}>Custom amounts</button>
      </div>

      {form.splitType === "equal" ? (
        <div className="check-list">
          {members.map((m) => (
            <label className="check-row" key={m.id}>
              <input type="checkbox" checked={participants.includes(m.id)}
                onChange={() => toggle(m.id)} />
              {m.name}
            </label>
          ))}
        </div>
      ) : (
        <div className="check-list">
          {members.map((m) => (
            <div className="share-row" key={m.id}>
              <span>{m.name}</span>
              <input type="number" min="0" step="0.01" value={shares[m.id] ?? ""} placeholder="0"
                onChange={(e) => { setShares((s) => ({ ...s, [m.id]: e.target.value })); setErrors((x) => ({ ...x, split: undefined })); }} />
            </div>
          ))}
          <p className={`hint ${gap === 0 && amountPaise > 0 ? "pos" : "muted"}`}>
            {amountPaise === 0
              ? "Enter the total amount first"
              : gap === 0
              ? "Shares match the total"
              : gap > 0
              ? `${formatCurrency(gap, currency)} still to assign`
              : `${formatCurrency(-gap, currency)} over the total`}
          </p>
        </div>
      )}
      {errors.split && <p className="field-error">{errors.split}</p>}

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Add expense</button>
      </div>
    </form>
  );
}