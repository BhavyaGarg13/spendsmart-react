import { useMemo } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { useBudgets } from "../context/BudgetContext";
import { useGroups } from "../context/GroupContext";
import { useAuth } from "../context/AuthContext";
import { useActivity } from "./useActivity";
import { formatCurrency } from "../utils/format";
import { detectRecurring } from "../utils/recurring";
import { badgeStatus, buildInsights, healthScore, savingsTip } from "../utils/insights";

export function useInsights() {
  const { expenses } = useExpenses();
  const { budgets } = useBudgets();
  const { groups, sharedExpenses } = useGroups();
  const { user } = useAuth();
  const [activity] = useActivity();
  const currency = user?.currency ?? "INR";
  const income = user?.monthlyIncome ?? 0;

  return useMemo(() => {
    const fmt = (v) => formatCurrency(v, currency);
    return {
      fmt,
      health: healthScore({ expenses, budgets, income }),
      insights: buildInsights({ expenses, budgets, fmt }),
      recurring: detectRecurring(expenses),
      tip: savingsTip(expenses),
      badges: badgeStatus({ expenses, budgets, groups, sharedExpenses, activity, income }),
    };
  }, [expenses, budgets, groups, sharedExpenses, activity, income, currency]);
}