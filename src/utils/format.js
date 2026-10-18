export const today = () => new Date().toLocaleDateString("en-CA");
export const monthKey = (iso) => iso.slice(0, 7);

export function prevMonthKey(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 2, 1).toLocaleDateString("en-CA").slice(0, 7);
}

export function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1 + delta, 1).toLocaleDateString("en-CA").slice(0, 7);
}

export function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

// Days remaining in the month, counting from tomorrow. 0 for past or future months.
export function daysLeftInMonth(key) {
  const now = new Date();
  const current = now.toLocaleDateString("en-CA").slice(0, 7);
  if (key !== current) return 0;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return lastDay - now.getDate();
}

