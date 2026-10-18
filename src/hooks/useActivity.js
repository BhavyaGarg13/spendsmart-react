import { useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocalStorage } from "./useLocalStorage";

export function useActivity() {
  const { user } = useAuth();
  const [activity, setActivity] = useLocalStorage(`${user?.id ?? "guest"}:activity`, {});
  const mark = useCallback(
    (name) => setActivity((a) => (a[name] ? a : { ...a, [name]: true })),
    [setActivity]
  );
  return [activity, mark];
}