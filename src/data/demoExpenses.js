import { categorizeExpense } from "../utils/categorizeExpense";

function dateFor(monthsAgo, day) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  let dd = Math.min(day, lastDay);
  if (monthsAgo === 0) dd = Math.min(dd, now.getDate());
  d.setDate(dd);
  return d.toLocaleDateString("en-CA");
}

// [title, amount, merchant, monthsAgo, day, paymentMethod]
const ROWS = [
  ["Dinner", 850, "Zomato", 0, 3, "UPI"],
  ["Cab to campus", 220, "Uber", 0, 5, "UPI"],
  ["Netflix", 649, "Netflix", 0, 7, "Card"],
  ["Groceries", 1400, "Blinkit", 0, 9, "UPI"],
  ["Headphones", 2499, "Amazon", 0, 11, "Card"],
  ["Mobile recharge", 299, "Jio", 0, 12, "UPI"],
  ["Lunch", 320, "Swiggy", 0, 14, "UPI"],
  ["Movie", 600, "BookMyShow", 0, 16, "UPI"],
  ["Online course", 799, "Udemy", 1, 4, "Card"],
  ["Netflix", 649, "Netflix", 1, 7, "Card"],
  ["Dinner", 1200, "Zomato", 1, 10, "UPI"],
  ["Cab", 340, "Ola", 1, 12, "UPI"],
  ["Clothes", 1999, "Myntra", 1, 15, "Card"],
  ["Medicines", 450, "PharmEasy", 1, 20, "UPI"],
  ["Netflix", 649, "Netflix", 2, 7, "Card"],
  ["Groceries", 1650, "BigBasket", 2, 8, "UPI"],
  ["Train ticket", 540, "IRCTC", 2, 18, "UPI"],
  ["Lunch", 280, "Swiggy", 2, 22, "UPI"],
];

export function demoExpenses() {
  return ROWS.map(([title, amount, merchant, monthsAgo, day, paymentMethod]) => ({
    id: crypto.randomUUID(),
    title,
    amount,
    merchant,
    category: categorizeExpense(merchant),
    date: dateFor(monthsAgo, day),
    paymentMethod,
  }));
}