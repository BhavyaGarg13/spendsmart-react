
import { createContext, useContext, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import {
  clearUserKeys,
  getData,
  removeData,
  saveData
} from '../services/storage';
import { uid } from '../utils/format';
import {
  makeDemoBudgets,
  makeDemoExpenses,
  makeDemoGroup
} from '../data/demoData';

const ThemeContext = createContext();
const ToastContext = createContext();
const AuthContext = createContext();
const ExpenseContext = createContext();
const BudgetContext = createContext();
const GroupContext = createContext();

// ==================== THEME CONTEXT ====================

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('theme', 'dark');

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  useMemo(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

// ==================== TOAST CONTEXT ====================

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = 'success') => {
    const id = uid();

    setToasts((t) => [...t, { id, message, type }]);

    setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== id)),
      3000
    );
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div
        className="fixed bottom-4 right-4 z-100 flex w-[min(360px,calc(100vw-32px))] flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-lg border-l-4 bg-surface px-4 py-3 text-sm shadow-xl ${
              t.type === 'error' ? 'border-danger' : 'border-brand'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ==================== AUTH CONTEXT ====================

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('users', []);
  const [session, setSession] = useLocalStorage('session', null);

  const currentUser = useMemo(
    () => users.find((u) => u.id === session) || null,
    [users, session]
  );

  const register = ({ name, email, password }) => {
    if (
      users.some((u) => u.email.toLowerCase() === email.toLowerCase())
    ) {
      return { error: 'Email already registered' };
    }

    const user = {
      id: uid(),
      name,
      email,
      password,
      currency: 'INR',
      monthlyIncome: 0
    };

    setUsers((list) => [...list, user]);
    setSession(user.id);

    return { user };
  };

  const login = (email, password) => {
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!user) {
      return { error: 'Invalid email or password' };
    }

    setSession(user.id);

    return { user };
  };

  const logout = () => setSession(null);

  const updateUser = (patch) =>
    setUsers((list) =>
      list.map((u) =>
        u.id === currentUser?.id ? { ...u, ...patch } : u
      )
    );

  const changePassword = (current, next) => {
    if (!currentUser || currentUser.password !== current) {
      return false;
    }

    updateUser({ password: next });

    return true;
  };

  const startDemo = () => {
    let demo = users.find(
      (u) => u.email === 'demo@spendsmart.app'
    );

    if (!demo) {
      demo = {
        id: uid(),
        name: 'Demo User',
        email: 'demo@spendsmart.app',
        password: 'demo1234',
        currency: 'INR',
        monthlyIncome: 50000
      };

      setUsers((list) => [...list, demo]);

      saveData(`${demo.id}:expenses`, makeDemoExpenses());
      saveData(`${demo.id}:budgets`, makeDemoBudgets());

      const seeded = makeDemoGroup(demo);
      const groupId = seeded.group.id;

      saveData(`${demo.id}:groups`, [seeded.group]);

      saveData(
        `${demo.id}:sharedExpenses`,
        seeded.expenses.map((e) => ({ ...e, groupId }))
      );
    }

    setSession(demo.id);

    return demo;
  };

  const deleteAccount = () => {
    if (!currentUser) return;

    clearUserKeys(currentUser.id);

    setUsers((list) =>
      list.filter((u) => u.id !== currentUser.id)
    );

    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        session,
        register,
        login,
        logout,
        startDemo,
        updateUser,
        changePassword,
        deleteAccount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// ==================== EXPENSE CONTEXT ====================

export function ExpenseProvider({ children }) {
  const { currentUser } = useAuth();

  const [expenses, setExpenses] = useLocalStorage(
    currentUser
      ? `${currentUser.id}:expenses`
      : 'guest:expenses',
    []
  );

  const addExpense = (e) =>
    setExpenses((list) => [{ ...e, id: uid() }, ...list]);

  const updateExpense = (id, patch) =>
    setExpenses((list) =>
      list.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      )
    );

  const deleteExpense = (id) =>
    setExpenses((list) => list.filter((e) => e.id !== id));

  const loadDemo = () => setExpenses(makeDemoExpenses());

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        setExpenses,
        addExpense,
        updateExpense,
        deleteExpense,
        loadDemo
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export const useExpenses = () => useContext(ExpenseContext);

// ==================== BUDGET CONTEXT ====================

export function BudgetProvider({ children }) {
  const { currentUser } = useAuth();

  const [budgets, setBudgets] = useLocalStorage(
    currentUser
      ? `${currentUser.id}:budgets`
      : 'guest:budgets',
    []
  );

  const addBudget = (b) =>
    setBudgets((list) => [...list, { ...b, id: uid() }]);

  const updateBudget = (id, patch) =>
    setBudgets((list) =>
      list.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      )
    );

  const deleteBudget = (id) =>
    setBudgets((list) => list.filter((b) => b.id !== id));

  const loadDemo = () => setBudgets(makeDemoBudgets());

  return (
    <BudgetContext.Provider
      value={{
        budgets,
        setBudgets,
        addBudget,
        updateBudget,
        deleteBudget,
        loadDemo
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export const useBudgets = () => useContext(BudgetContext);

// ==================== GROUP CONTEXT ====================

export function GroupProvider({ children }) {
  const { currentUser } = useAuth();

  const [groups, setGroups] = useLocalStorage(
    currentUser
      ? `${currentUser.id}:groups`
      : 'guest:groups',
    []
  );

  const [sharedExpenses, setSharedExpenses] = useLocalStorage(
    currentUser
      ? `${currentUser.id}:sharedExpenses`
      : 'guest:sharedExpenses',
    []
  );

  const addGroup = (g) =>
    setGroups((list) => [...list, { ...g, id: uid() }]);

  const updateGroup = (id, patch) =>
    setGroups((list) =>
      list.map((g) =>
        g.id === id ? { ...g, ...patch } : g
      )
    );

  const deleteGroup = (id) => {
    setGroups((list) => list.filter((g) => g.id !== id));

    setSharedExpenses((list) =>
      list.filter((e) => e.groupId !== id)
    );
  };

  const addSharedExpense = (e) =>
    setSharedExpenses((list) => [
      { ...e, id: uid() },
      ...list
    ]);

  const deleteSharedExpense = (id) =>
    setSharedExpenses((list) =>
      list.filter((e) => e.id !== id)
    );

  const loadDemo = () => {
    const seeded = makeDemoGroup(currentUser);
    const groupId = seeded.group.id;

    setGroups([seeded.group]);

    setSharedExpenses(
      seeded.expenses.map((e) => ({ ...e, groupId }))
    );
  };

  return (
    <GroupContext.Provider
      value={{
        groups,
        setGroups,
        sharedExpenses,
        setSharedExpenses,
        addGroup,
        updateGroup,
        deleteGroup,
        addSharedExpense,
        deleteSharedExpense,
        loadDemo
      }}
    >
      {children}
    </GroupContext.Provider>
  );
}

export const useGroups = () => useContext(GroupContext);
