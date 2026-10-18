import { useCallback, useEffect, useState } from "react";
import { getData, saveData } from "../services/storage";

export function useLocalStorage(key, fallback) {
  const [state, setState] = useState(() => ({
    key,
    value: getData(key, fallback),
  }));

  let current = state;
  if (state.key !== key) {
    current = { key, value: getData(key, fallback) };
    setState(current);
  }

  useEffect(() => {
    saveData(current.key, current.value);
  }, [current.key, current.value]);

  const setValue = useCallback((next) => {
    setState((prev) => ({
      key: prev.key,
      value: typeof next === "function" ? next(prev.value) : next,
    }));
  }, []);

  return [current.value, setValue];
}