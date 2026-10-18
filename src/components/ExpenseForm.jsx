import { useState } from "react";
import { CATEGORIES, categorizeExpense } from "../utils/categorizeExpense";
import { today } from "../utils/format";
import "./ui.css";
import "./forms.css";

const METHODS = ["UPI", "Card", "Cash", "Net Banking"];

export default function ExpenseForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial ?? {
      title: "", amount: "", merchant: "", category: "Other",
      date: today(), paymentMethod: "UPI",
    }
  );
  const [categoryTouched, setCategoryTouched] = useState(Boolean(initial));
  const [errors, setErrors] = useState({});

  function change(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "merchant" && !categoryTouched) {
        next.category = categorizeExpense(value);
      }
      return next;
    });
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const er = {};
    if (!form.title.trim()) er.title = "Title is required";
    const amount = Number(form.amount);
    if (!form.amount || !(amount > 0)) er.amount = "Enter an amount greater than 0";
    if (!form.date) er.date = "Date is required";
    else if (form.date > today()) er.date = "Date cannot be in the future";
    setErrors(er);
    if (Object.keys(er).length) return;

    onSubmit({
      title: form.title.trim(),
      amount,
      merchant: form.merchant.trim(),
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input 
        id="title" 
        value={form.title} 
        onChange={(e) => change("title", e.target.value)} 
        autoFocus
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input id="amount" type="number" min="0" step="0.01" value={form.amount}
            onChange={(e) => change("amount", e.target.value)}
            autoFocus
            />
          {errors.amount && <p className="field-error">{errors.amount}</p>}
        </div>
        <div className="field">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" max={today()} value={form.date}
            onChange={(e) => change("date", e.target.value)} autoFocus/>
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="merchant">Merchant (e.g. Zomato)</label>
        <input id="merchant" value={form.merchant}
          onChange={(e) => change("merchant", e.target.value)} autoFocus/>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" value={form.category}
            onChange={(e) => { setCategoryTouched(true); change("category", e.target.value); }}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="method">Payment method</label>
          <select id="method" value={form.paymentMethod}
            onChange={(e) => change("paymentMethod", e.target.value)}>
            {METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">
          {initial ? "Save changes" : "Add expense"}
        </button>
      </div>
    </form>
  );
}