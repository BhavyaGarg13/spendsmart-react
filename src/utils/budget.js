import { monthKey } from "./format";

export const OVERALL = "All"; // a budget for total monthly spending

const sum = (list) => list.reduce((s, e) => s + e.amount, 0);

// status: "ok" under 80%, "warn" from 80% up to the limit, "over" above the limit
export function budgetStatus(budgets, expenses, month) {
  const monthExpenses = expenses.filter((e) => monthKey(e.date) === month);
  const total = sum(monthExpenses);

  return budgets
    .filter((b) => b.month === month)
    .map((b) => {
      const spent =
        b.category === OVERALL
          ? total
          : sum(monthExpenses.filter((e) => e.category === b.category));
      const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      const status = spent > b.limit ? "over" : pct >= 80 ? "warn" : "ok";
      return { ...b, spent, remaining: b.limit - spent, pct, status };
    })
    .sort((a, b) =>
      a.category === OVERALL ? -1 : b.category === OVERALL ? 1 : b.pct - a.pct
    );
}