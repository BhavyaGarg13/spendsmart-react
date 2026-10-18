
import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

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

    // Remove this user's session and account
    setSessionId(null);
    setUsers((us) => us.filter((u) => u.id !== id));

    // Remove local data stored under this user's prefix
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
