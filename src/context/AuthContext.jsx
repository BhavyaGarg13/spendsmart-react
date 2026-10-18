
import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { saveData } from "../services/storage";
import { demoExpenses } from "../data/demoExpenses";
import { demoBudgets } from "../data/demoBudgets";
import { demoGroup } from "../data/demoGroup";

const DEMO_EMAIL = "demo@spendsmart.app";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage("users", []);
  const [sessionId, setSessionId] = useLocalStorage("session", null);

  const user = users.find((u) => u.id === sessionId) || null;

  function register({ name, email, password }) {
    if (
      users.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      )
    ) {
      return { ok: false, error: "Email already registered" };
    }

    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
      currency: "INR",
      monthlyIncome: 0,
    };

    setUsers([...users, newUser]);
    setSessionId(newUser.id);

    return { ok: true };
  }

  function login({ email, password }) {
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!found) {
      return { ok: false, error: "Invalid email or password" };
    }

    setSessionId(found.id);
    return { ok: true };
  }

  function startDemo() {
    let demo = users.find(
      (u) => u.email.toLowerCase() === DEMO_EMAIL
    );

    if (!demo) {
      demo = {
        id: crypto.randomUUID(),
        name: "Demo User",
        email: DEMO_EMAIL,
        password: "demo1234",
        currency: "INR",
        monthlyIncome: 50000,
      };

      const { group, expenses } = demoGroup(demo.id, demo.name);

      saveData(`${demo.id}:expenses`, demoExpenses());
      saveData(`${demo.id}:budgets`, demoBudgets());
      saveData(`${demo.id}:groups`, [group]);
      saveData(`${demo.id}:sharedExpenses`, expenses);

      setUsers([...users, demo]);
    }

    setSessionId(demo.id);
    return { ok: true };
  }

  function logout() {
    setSessionId(null);
  }

  function updateProfile(updates) {
    if (!user) {
      return { ok: false, error: "No user is logged in" };
    }

    if (
      updates.email &&
      users.some(
        (u) =>
          u.id !== sessionId &&
          u.email.toLowerCase() === updates.email.toLowerCase()
      )
    ) {
      return {
        ok: false,
        error: "That email is used by another account",
      };
    }

    setUsers((us) =>
      us.map((u) =>
        u.id === sessionId ? { ...u, ...updates } : u
      )
    );

    return { ok: true };
  }

  function changePassword(current, next) {
    if (!user) {
      return { ok: false, error: "No user is logged in" };
    }

    if (user.password !== current) {
      return {
        ok: false,
        error: "Current password is incorrect",
      };
    }

    setUsers((us) =>
      us.map((u) =>
        u.id === sessionId ? { ...u, password: next } : u
      )
    );

    return { ok: true };
  }

  function deleteAccount() {
    if (!sessionId) {
      return { ok: false, error: "No user is logged in" };
    }

    const id = sessionId;

    setSessionId(null);
    setUsers((us) => us.filter((u) => u.id !== id));

    Object.keys(localStorage)
      .filter((key) => key.startsWith(`spendsmart_${id}:`))
      .forEach((key) => localStorage.removeItem(key));

    return { ok: true };
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        startDemo,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}
