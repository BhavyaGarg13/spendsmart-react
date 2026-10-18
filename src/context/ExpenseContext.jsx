import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

const ExpenseContext = createContext(null);

export function ExpenseProvider({ children }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useLocalStorage(
    `${user?.id ?? "guest"}:expenses`,
    []
  );

  function addExpense(expense) {
    setExpenses((current) => [
      ...current,
      { ...expense, id: crypto.randomUUID() },
    ]);
  }

  function updateExpense(id, updates) {
    setExpenses((current) =>
      current.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  }

  function deleteExpense(id) {
    setExpenses((current) => current.filter((e) => e.id !== id));
  }

  return (
    <ExpenseContext.Provider
      value={{ expenses, setExpenses, addExpense, updateExpense, deleteExpense }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used inside ExpenseProvider");
  return ctx;
}