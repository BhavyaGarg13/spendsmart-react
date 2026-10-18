export const CATEGORIES = [
  "Food", "Groceries", "Transport", "Shopping", "Entertainment",
  "Bills", "Health", "Education", "Other",
];

const RULES = {
  Food: ["zomato", "swiggy", "dominos", "mcdonald", "starbucks", "cafe", "restaurant"],
  Groceries: ["blinkit", "zepto", "bigbasket", "dmart"],
  Transport: ["uber", "ola", "rapido", "irctc", "metro", "petrol", "fuel"],
  Shopping: ["amazon", "flipkart", "myntra", "ajio"],
  Entertainment: ["netflix", "spotify", "hotstar", "bookmyshow", "prime"],
  Bills: ["jio", "airtel", "electricity", "broadband", "recharge"],
  Health: ["pharmeasy", "apollo", "1mg", "pharmacy"],
  Education: ["udemy", "coursera", "unacademy", "tuition"],
};

export function categorizeExpense(merchant = "") {
  const text = merchant.trim().toLowerCase();
  if (!text) return "Other";
  for (const [category, keywords] of Object.entries(RULES)) {
    if (keywords.some((k) => text.includes(k))) return category;
  }
  return "Other";
}