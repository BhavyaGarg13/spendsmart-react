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