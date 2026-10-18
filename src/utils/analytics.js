import { monthKey, shiftMonth, today } from "./format";

export const sum = (list) => list.reduce((s, e) => s + e.amount, 0);
export const dayOf = (iso) => Number(iso.slice(8, 10));

export function shortMonth(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

// The last `count` month keys, oldest first, ending at `to`
export function lastMonths(count, to = monthKey(today())) {
  return Array.from({ length: count }, (_, i) => shiftMonth(to, i - (count - 1)));
}

export function monthlyTotals(expenses, months) {
  return months.map((m) => sum(expenses.filter((e) => monthKey(e.date) === m)));
}

export function categoryTotals(expenses, month) {
  const out = {};
  expenses
    .filter((e) => monthKey(e.date) === month)
    .forEach((e) => { out[e.category] = (out[e.category] ?? 0) + e.amount; });
  return out;
}

export function topMerchants(expenses, months, limit = 5) {
  const set = new Set(months);
  const map = {};
  expenses
    .filter((e) => set.has(monthKey(e.date)) && e.merchant?.trim())
    .forEach((e) => {
      const key = e.merchant.trim().toLowerCase();
      const cur = map[key] ?? { name: e.merchant.trim(), total: 0, count: 0 };
      cur.total += e.amount;
      cur.count += 1;
      map[key] = cur;
    });
  return Object.values(map).sort((a, b) => b.total - a.total).slice(0, limit);
}

// Spend in a month up to and including a given day of the month
export function spentToDate(expenses, month, day, category) {
  return sum(
    expenses.filter(
      (e) =>
        monthKey(e.date) === month &&
        dayOf(e.date) <= day &&
        (!category || e.category === category)
    )
  );
}