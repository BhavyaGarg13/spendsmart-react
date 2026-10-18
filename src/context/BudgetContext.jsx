import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  const { user } = useAuth();
  const [budgets, setBudgets] = useLocalStorage(
    `${user?.id ?? "guest"}:budgets`,
    []
  );

  // Adds a budget, or updates the limit if month + category already exists
  function saveBudget({ month, category, limit }) {
    setBudgets((cur) => {
      const i = cur.findIndex((b) => b.month === month && b.category === category);
      if (i >= 0) return cur.map((b, idx) => (idx === i ? { ...b, limit } : b));
      return [...cur, { id: crypto.randomUUID(), month, category, limit }];
    });
  }

  function deleteBudget(id) {
    setBudgets((cur) => cur.filter((b) => b.id !== id));
  }

  // Copies budgets from one month to another, skipping categories already set.
  // Returns how many were added.
  function copyFromMonth(from, to) {
    const existing = new Set(budgets.filter((b) => b.month === to).map((b) => b.category));
    const toAdd = budgets
      .filter((b) => b.month === from && !existing.has(b.category))
      .map((b) => ({ ...b, id: crypto.randomUUID(), month: to }));
    if (toAdd.length) setBudgets([...budgets, ...toAdd]);
    return toAdd.length;
  }

  return (
    <BudgetContext.Provider
      value={{ budgets, setBudgets, saveBudget, deleteBudget, copyFromMonth }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudgets() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error("useBudgets must be used inside BudgetProvider");
  return ctx;
}