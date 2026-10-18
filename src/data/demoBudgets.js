import { monthKey, today } from "../utils/format";

export function demoBudgets() {
  const month = monthKey(today());
  const make = (category, limit) => ({
    id: crypto.randomUUID(),
    month,
    category,
    limit,
  });
  return [make("Food", 1000), make("Shopping", 3000), make("All", 10000)];
}