
import { useMemo } from "react";

import {
  BrainCircuit,
  Check,
  Lock,
  TrendingUp,
} from "lucide-react";

import {
  PageHeader,
  Panel,
  ScoreRing,
  ProgressBar,
  EmptyState,
} from "../components/UI";

import {
  useAuth,
  useBudgets,
  useExpenses,
  useGroups,
} from "../context/AppContext";

import { detectRecurring } from "../utils/recurring";
import { healthScore } from "../utils/health";

import {
  formatCurrency,
  monthKey,
  prevMonthKey,
} from "../utils/format";

import { categoryTotals } from "../utils/analytics";

const badgeDefs = [
  [
    "First Step",
    "Add your first expense",
    (d) => d.expenses.length >= 1,
  ],
  [
    "Tracker",
    "Record 10 expenses",
    (d) => d.expenses.length >= 10,
  ],
  [
    "Planner",
    "Set a budget",
    (d) => d.budgets.length > 0,
  ],
  [
    "On Budget",
    "Keep current budgets under their limits",
    (d) =>
      d.currentBudgets.length > 0 &&
      d.currentBudgets.every((b) => b.spent <= b.limit),
  ],
  [
    "Team Player",
    "Create a group",
    (d) => d.groups.length > 0,
  ],
  [
    "Square Up",
    "Record a settlement payment",
    (d) => d.shared.some((e) => e.isSettlement),
  ],
  [
    "7-Day Streak",
    "Log expenses on 7 consecutive days",
    (d) => {
      const dates = [
        ...new Set(d.expenses.map((e) => e.date)),
      ].sort();

      return dates.some((x, i) =>
        dates.slice(i, i + 7).every(
          (v, j) =>
            new Date(v).getTime() ===
            new Date(x).getTime() + j * 86400000
        )
      );
    },
  ],
  [
    "Reporter",
    "Export a report",
    (d) => d.exported,
  ],
  [
    "Saver",
    "Leave at least 20% of income unspent",
    (d) =>
      d.income > 0 &&
      d.currentSpend > 0 &&
      (d.income - d.currentSpend) / d.income >= 0.2,
  ],
];

export default function AIInsights() {
  const { currentUser } = useAuth();

  const { expenses } = useExpenses();
  const { budgets } = useBudgets();

  const { groups, sharedExpenses } = useGroups();

  const health = healthScore({
    expenses,
    budgets,
    income: currentUser.monthlyIncome,
  });

  const recurring = detectRecurring(expenses);

  const month = monthKey();

  const cats = categoryTotals(expenses, month);

  const top = Object.entries(cats).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const currentSpend = expenses
    .filter((e) => e.date?.startsWith(month))
    .reduce(
      (s, e) => s + Number(e.amount || 0),
      0
    );

  const data = {
    expenses,
    budgets,

    currentBudgets: budgets
      .filter((b) => b.month === month)
      .map((b) => ({
        ...b,

        spent: expenses
          .filter(
            (e) =>
              e.date?.startsWith(month) &&
              (b.category === "All" ||
                e.category === b.category)
          )
          .reduce(
            (s, e) => s + Number(e.amount || 0),
            0
          ),
      })),

    groups,
    shared: sharedExpenses,
    income: currentUser.monthlyIncome,
    currentSpend,

    exported: Boolean(
      localStorage.getItem(
        `spendsmart_${currentUser.id}:activity`
      )
    ),
  };

  const earned = badgeDefs.filter(
    ([, _, test]) => test(data)
  ).length;

  const insights = useMemo(() => {
    const previous = expenses
      .filter((e) =>
        e.date?.startsWith(prevMonthKey(month))
      )
      .reduce(
        (s, e) => s + Number(e.amount || 0),
        0
      );

    const items = [];

    if (
      previous &&
      currentSpend > previous * 1.25 &&
      currentSpend - previous >= 500
    ) {
      items.push([
        "Heads up",
        "Spending is up",
        "This month is trending above the same monthly view from last month.",
      ]);
    }

    if (
      previous &&
      currentSpend < previous * 0.75 &&
      previous - currentSpend >= 500
    ) {
      items.push([
        "Good news",
        "Spending is down",
        "Your current month is tracking below last month.",
      ]);
    }

    if (top) {
      items.push([
        "Insight",
        "Your biggest category",
        `${top[0]} accounts for ${formatCurrency(
          top[1],
          currentUser.currency
        )} this month.`,
      ]);
    }

    if (recurring.length) {
      items.push([
        "Insight",
        "Recurring payments spotted",
        `${recurring.length} merchant pattern${
          recurring.length > 1 ? "s" : ""
        } appear across three or more months.`,
      ]);
    }

    return items;
  }, [
    expenses,
    month,
    currentSpend,
    top,
    recurring,
    currentUser.currency,
  ]);

  return (
    <div>
      <PageHeader
        title="AI insights"
        description="Insights come from transparent rules applied to your own data. No external AI service is used."
      />

      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <Panel
          title="Financial health"
          description="A simple rule of thumb — not a credit score or financial advice."
        >
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <ScoreRing score={health.score ?? 0} />

            <div>
              <p className="text-xl font-semibold">
                {health.score == null
                  ? "Build your score"
                  : health.score >= 75
                    ? "Healthy"
                    : health.score >= 50
                      ? "Fair"
                      : "Needs attention"}
              </p>

              <p className="mt-2 text-sm leading-6 text-muted">
                {health.score == null
                  ? "Set a budget, add monthly income, or spend across two months to activate the components."
                  : `${health.score} points from ${
                      health.components.length
                    } available rule${
                      health.components.length === 1
                        ? ""
                        : "s"
                    }.`}
              </p>
            </div>
          </div>

          {health.components.length > 0 && (
            <div className="mt-6 space-y-4">
              {health.components.map((c) => (
                <div key={c.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{c.label}</span>

                    <span className="text-muted">
                      {c.points} / {c.max}
                    </span>
                  </div>

                  <ProgressBar
                    value={(c.points / c.max) * 100}
                  />

                  <p className="mt-1 text-xs text-muted">
                    {c.note}
                  </p>
                </div>
              ))}
            </div>
          )}

          <details className="mt-6 border-t pt-4">
            <summary className="cursor-pointer text-sm font-semibold text-brand-text">
              How is this calculated?
            </summary>

            <p className="mt-3 text-sm leading-6 text-muted">
              Budget adherence is worth 40 points,
              savings rate 30, and same-day spending
              trend 30. Components without data are
              dropped and the result is rescaled to 100.
            </p>
          </details>
        </Panel>

        <Panel
          title="Spending insights"
          description="Ordered by attention, then good news, then context."
        >
          {insights.length ? (
            <div className="space-y-3">
              {insights.map(([tag, title, copy]) => (
                <div
                  key={title}
                  className="rounded-lg border bg-canvas p-4"
                >
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      tag === "Heads up"
                        ? "text-warn"
                        : "text-brand-text"
                    }`}
                  >
                    {tag}
                  </span>

                  <h3 className="mt-2">
                    {title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-muted">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No strong pattern yet"
              message="Keep recording expenses and the rules will surface patterns here."
            />
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel
          title="Recurring payments"
          description="Rule: same merchant in at least three different months, within 5% of the median amount."
        >
          {recurring.length ? (
            <>
              <div className="space-y-3">
                {recurring.map((r) => (
                  <div
                    key={r.merchant}
                    className="flex items-center justify-between border-b pb-3"
                  >
                    <div>
                      <p className="font-medium">
                        {r.merchant}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {r.category} · seen in {r.months} months
                      </p>
                    </div>

                    <strong>
                      {formatCurrency(
                        r.amount,
                        currentUser.currency
                      )}
                    </strong>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-sm text-muted">
                Approximate monthly total:{" "}
                {formatCurrency(
                  recurring.reduce(
                    (s, r) => s + r.amount,
                    0
                  ),
                  currentUser.currency
                )}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              Record the same merchant across three
              months to see a recurring pattern.
            </p>
          )}
        </Panel>

        <Panel title="A savings nudge">
          <p className="text-sm leading-7 text-muted">
            {top
              ? `Your largest category is ${top[0]}. Consider setting a small category limit and reviewing the next three ${top[0].toLowerCase()} payments before they happen.`
              : "Once you have a few expenses, this panel will suggest a small, practical next step based on your top category."}
          </p>
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Badges"
        description={`${earned} of 9 earned · computed from current data, so badges can re-lock if data is deleted.`}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badgeDefs.map(([name, copy, test]) => {
            const active = test(data);

            return (
              <div
                key={name}
                className={`rounded-lg border p-4 ${
                  active
                    ? "bg-brand-soft"
                    : "bg-canvas opacity-65"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3>{name}</h3>

                  {active ? (
                    <Check
                      size={17}
                      className="text-good"
                    />
                  ) : (
                    <Lock
                      size={16}
                      className="text-muted"
                    />
                  )}
                </div>

                <p className="mt-2 text-xs text-muted">
                  {copy}
                </p>

                <p
                  className={`mt-3 text-xs font-semibold ${
                    active
                      ? "text-good"
                      : "text-muted"
                  }`}
                >
                  {active ? "Earned" : "Locked"}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
