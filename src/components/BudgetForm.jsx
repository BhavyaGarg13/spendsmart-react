import { useState } from "react";
import { OVERALL } from "../utils/budget";
import "./ui.css";
import "./forms.css";

export default function BudgetForm({ initial, categories, onSubmit, onCancel }) {
  const [category, setCategory] = useState(initial?.category ?? categories[0]);
  const [limit, setLimit] = useState(initial ? String(initial.limit) : "");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const value = Number(limit);
    if (!limit || !(value > 0)) {
      setError("Enter a limit greater than 0");
      return;
    }
    onSubmit({ category, limit: value });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="b-category">Category</label>
        <select
          id="b-category"
          value={category}
          disabled={Boolean(initial)}
          onChange={(e) => setCategory(e.target.value)}
        >
          {(initial ? [initial.category] : categories).map((c) => (
            <option key={c} value={c}>
              {c === OVERALL ? "Overall (all categories)" : c}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="b-limit">Monthly limit</label>
        <input
          id="b-limit"
          type="number"
          min="0"
          step="1"
          value={limit}
          onChange={(e) => { setLimit(e.target.value); setError(""); }}
          autoFocus
        />
        {error && <p className="field-error">{error}</p>}
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">
          {initial ? "Save changes" : "Set budget"}
        </button>
      </div>
    </form>
  );
}