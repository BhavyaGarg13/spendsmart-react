
import { monthKey, prevMonthKey } from './format';

export function healthScore({
  expenses = [],
  budgets = [],
  income = 0
}) {
  const month = monthKey();
  const previous = prevMonthKey(month);

  const currentSpend = expenses
    .filter((e) => e.date?.startsWith(month))
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  const budgetRows = budgets.filter((b) => b.month === month);

  const components = [];

  if (budgetRows.length) {
    const average =
      budgetRows.reduce((s, b) => {
        const spent = expenses
          .filter(
            (e) =>
              e.date?.startsWith(month) &&
              (b.category === 'All' || e.category === b.category)
          )
          .reduce((x, e) => x + Number(e.amount || 0), 0);

        const pct = b.limit ? spent / b.limit : 1;

        return s + (pct < 0.8 ? 1 : pct <= 1 ? 0.5 : 0);
      }, 0) / budgetRows.length;

    components.push({
      label: 'Budget adherence',
      points: Math.round(40 * average),
      max: 40,
      note: 'Budgets under 80% used earn full points.'
    });
  }

  if (income > 0) {
    const rate = (income - currentSpend) / income;

    components.push({
      label: 'Savings rate',
      points: Math.round(
        30 * Math.min(1, Math.max(0, rate / 0.2))
      ),
      max: 30,
      note: 'Up to 20% unspent income earns full points.'
    });
  }

  const day = new Date().getDate();

  const previousSpend = expenses
    .filter(
      (e) =>
        e.date?.startsWith(previous) &&
        Number(e.date.slice(8, 10)) <= day
    )
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  if (previousSpend > 0) {
    const change =
      ((currentSpend - previousSpend) / previousSpend) * 100;

    components.push({
      label: 'Spending trend',
      points: Math.round(
        30 * Math.min(1, Math.max(0, (30 - change) / 40))
      ),
      max: 30,
      note: 'Spending less than the same period last month scores higher.'
    });
  }

  const available = components.reduce((s, c) => s + c.max, 0);
  const earned = components.reduce((s, c) => s + c.points, 0);

  return {
    score: available ? Math.round((earned / available) * 100) : null,
    components,
    currentSpend
  };
}
