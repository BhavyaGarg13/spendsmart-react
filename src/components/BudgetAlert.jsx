import { AlertTriangle } from "lucide-react";
import { formatCurrency } from "../utils/format";
import { OVERALL } from "../utils/budget";
import "./budget.css";

export default function BudgetAlert({ items, currency }) {
  if (!items.length) return null;
  return (
    <div className="budget-alert" role="alert">
      <AlertTriangle size={18} />
      <ul>
        {items.map((b) => {
          const name = b.category === OVERALL ? "Overall budget" : `${b.category} budget`;
          return (
            <li key={b.id}>
              {b.status === "over"
                ? `${name} exceeded by ${formatCurrency(-b.remaining, currency)}`
                : `${name} at ${Math.round(b.pct)}% (${formatCurrency(b.remaining, currency)} left)`}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
