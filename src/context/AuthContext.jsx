import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage("users", []);
  const [sessionId, setSessionId] = useLocalStorage("session", null);
  const user = users.find((u) => u.id === sessionId) || null;

  function register({ name, email, password }) {
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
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
    if (!found) return { ok: false, error: "Invalid email or password" };
    setSessionId(found.id);
    return { ok: true };
  }

  const logout = () => setSessionId(null);

  const updateProfile = (updates) =>
    setUsers((us) =>
      us.map((u) => (u.id === sessionId ? { ...u, ...updates } : u))
    );

  return (
    <AuthContext.Provider
      value={{ user, register, login, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}