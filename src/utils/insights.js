import { OVERALL, budgetStatus } from "./budget";
import { detectRecurring } from "./recurring";
import { categoryTotals, dayOf, spentToDate, sum } from "./analytics";
import { monthKey, prevMonthKey, today } from "./format";

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const daysInMonth = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
};

/* ---------- Financial health score (a simple rule of thumb, 0-100) ---------- */
export function healthScore({ expenses, budgets, income }) {
  const now = today();
  const month = monthKey(now);
  const last = prevMonthKey(month);
  const day = dayOf(now);
  const monthSpent = sum(expenses.filter((e) => monthKey(e.date) === month));
  const parts = [];

  const monthBudgets = budgetStatus(budgets, expenses, month);
  if (monthBudgets.length) {
    const points = monthBudgets.reduce(
      (s, b) => s + (b.status === "over" ? 0 : b.status === "warn" ? 0.5 : 1), 0
    );
    const within = monthBudgets.filter((b) => b.status !== "over").length;
    parts.push({
      key: "budget", label: "Budget adherence", max: 40,
      score: (40 * points) / monthBudgets.length,
      note: `${within} of ${monthBudgets.length} budgets within limit`,
    });
  }

  if (income > 0) {
    const rate = (income - monthSpent) / income;
    parts.push({
      key: "savings", label: "Savings rate", max: 30,
      score: 30 * clamp(rate / 0.2, 0, 1),
      note: `${Math.round(rate * 100)}% of monthly income unspent so far`,
    });
  }

  const before = spentToDate(expenses, last, day);
  if (before > 0) {
    const change = ((monthSpent - before) / before) * 100;
    parts.push({
      key: "trend", label: "Spending trend", max: 30,
      score: 30 * clamp((30 - change) / 40, 0, 1),
      note: `${change >= 0 ? "+" : ""}${Math.round(change)}% vs the same point last month`,
    });
  }

  if (!parts.length) return { score: null, label: "", parts: [] };
  const earned = parts.reduce((s, p) => s + p.score, 0);
  const max = parts.reduce((s, p) => s + p.max, 0);
  const score = Math.round((earned / max) * 100);
  return {
    score,
    label: score >= 75 ? "Healthy" : score >= 50 ? "Fair" : "Needs attention",
    parts,
  };
}

/* ---------- Insights ---------- */
export function buildInsights({ expenses, budgets, fmt }) {
  const now = today();
  const month = monthKey(now);
  const last = prevMonthKey(month);
  const day = dayOf(now);
  const thisMonth = expenses.filter((e) => monthKey(e.date) === month);
  const cats = categoryTotals(expenses, month);
  const total = sum(thisMonth);
  const out = [];

  // Category up or down vs the same point last month (thresholds are tunable)
  for (const [cat, amt] of Object.entries(cats)) {
    const before = spentToDate(expenses, last, day, cat);
    if (before <= 0) continue;
    const pct = Math.round((amt / before - 1) * 100);
    if (amt - before >= 500 && pct >= 25) {
      out.push({ id: `up-${cat}`, type: "warn", title: `${cat} spending is up ${pct}%`,
        text: `${fmt(amt)} so far this month, against ${fmt(before)} at the same point last month.` });
    } else if (before - amt >= 500 && pct <= -25) {
      out.push({ id: `down-${cat}`, type: "good", title: `${cat} spending is down ${-pct}%`,
        text: `${fmt(amt)} so far this month, against ${fmt(before)} at the same point last month.` });
    }
  }

  // Budgets that will run out early at the current pace
  if (day >= 5) {
    const dim = daysInMonth();
    budgetStatus(budgets, expenses, month).forEach((b) => {
      if (b.status === "over") return;
      const projected = (b.spent / day) * dim;
      if (projected > b.limit) {
        const name = b.category === OVERALL ? "Overall" : b.category;
        out.push({ id: `pace-${b.id}`, type: "warn", title: `${name} budget may run out early`,
          text: `At this pace you would spend about ${fmt(projected)} by month end, against a limit of ${fmt(b.limit)}.` });
      }
    });
  }

  // Biggest category
  const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
  if (top && total > 0) {
    out.push({ id: "top", type: "info", title: `${top[0]} is your biggest category`,
      text: `It makes up ${Math.round((top[1] / total) * 100)}% of this month's spending (${fmt(top[1])} of ${fmt(total)}).` });
  }

  // Recurring payments
  const rec = detectRecurring(expenses);
  if (rec.length) {
    const names = rec.slice(0, 3).map((r) => r.merchant).join(", ");
    out.push({ id: "recurring", type: "info",
      title: `${rec.length} recurring payment${rec.length > 1 ? "s" : ""} found`,
      text: `${names}${rec.length > 3 ? " and more" : ""} come to about ${fmt(sum(rec))} a month.` });
  }

  // Most frequent merchant
  const counts = {};
  thisMonth.forEach((e) => {
    const k = e.merchant?.trim();
    if (k) counts[k] = (counts[k] ?? 0) + 1;
  });
  const freq = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (freq && freq[1] >= 3) {
    out.push({ id: "freq", type: "info", title: `${freq[0]} shows up often`,
      text: `${freq[1]} payments to ${freq[0]} this month.` });
  }

  // Largest expense
  const big = [...thisMonth].sort((a, b) => b.amount - a.amount)[0];
  if (big) {
    out.push({ id: "big", type: "info", title: "Largest expense this month",
      text: `${big.title}${big.merchant ? ` (${big.merchant})` : ""}: ${fmt(big.amount)} on ${big.date}.` });
  }

  const order = { warn: 0, good: 1, info: 2 };
  return out.sort((a, b) => order[a.type] - order[b.type]);
}

/* ---------- Savings tip ---------- */
const TIPS = {
  Food: "Planning a few meals at home each week often costs less than ordering in.",
  Groceries: "Shopping from a written list helps avoid impulse purchases.",
  Transport: "Combining errands into fewer trips can cut cab and fuel costs.",
  Shopping: "Waiting a day or two before non-essential purchases helps avoid regret buys.",
  Entertainment: "Check each subscription and cancel the ones you no longer use.",
  Bills: "Review your plans once a year; a cheaper plan with similar features may exist.",
  Health: "Ask whether a generic version of a medicine is suitable; your pharmacist can tell you.",
  Education: "Look for free or discounted versions of courses before paying full price.",
  Other: "Give uncategorised expenses a category so your charts stay accurate.",
};

export function savingsTip(expenses) {
  if (!expenses.length) return null;
  let cats = categoryTotals(expenses, monthKey(today()));
  if (!Object.keys(cats).length) {
    cats = {};
    expenses.forEach((e) => { cats[e.category] = (cats[e.category] ?? 0) + e.amount; });
  }
  const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
  return { category: top[0], text: TIPS[top[0]] ?? TIPS.Other };
}

/* ---------- Badges (worked out from your data, so they can't be awarded twice) ---------- */
function longestStreak(expenses) {
  const days = [...new Set(expenses.map((e) => e.date))].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    // date-only ISO strings parse as UTC, so a day is exactly 86,400,000 ms
    run = prev && new Date(d) - new Date(prev) === 86400000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function badgeStatus({ expenses, budgets, groups, sharedExpenses, activity, income }) {
  const month = monthKey(today());
  const monthSpent = sum(expenses.filter((e) => monthKey(e.date) === month));
  const thisBudgets = budgetStatus(budgets, expenses, month);
  const rate = income > 0 ? (income - monthSpent) / income : null;

  return [
    { id: "first-expense", title: "First Step", desc: "Log your first expense", earned: expenses.length >= 1 },
    { id: "ten-expenses", title: "Tracker", desc: "Log 10 expenses", earned: expenses.length >= 10 },
    { id: "budget-set", title: "Planner", desc: "Set a budget", earned: budgets.length >= 1 },
    { id: "on-budget", title: "On Budget", desc: "Stay within every budget this month",
      earned: thisBudgets.length > 0 && thisBudgets.every((b) => b.status !== "over") },
    { id: "group", title: "Team Player", desc: "Create a group", earned: groups.length >= 1 },
    { id: "settled", title: "Square Up", desc: "Record a settlement payment", earned: sharedExpenses.some((e) => e.isSettlement) },
    { id: "streak", title: "7-Day Streak", desc: "Log expenses on 7 days in a row", earned: longestStreak(expenses) >= 7 },
    { id: "exporter", title: "Reporter", desc: "Export a CSV or PDF report", earned: Boolean(activity.exported) },
    { id: "saver", title: "Saver", desc: "Keep 20%+ of income unspent this month (set income in Profile)",
      earned: rate !== null && monthSpent > 0 && rate >= 0.2 },
  ];
}