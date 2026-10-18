import { today } from "./format";

const BOM = "\uFEFF"; // lets Excel show ₹ and other characters correctly

function cell(value) {
  let s = value == null ? "" : String(value);
  // Stop spreadsheet apps from running text that starts like a formula
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function expensesToCsv(expenses) {
  const header = ["Date", "Title", "Merchant", "Category", "Amount", "Payment Method"];
  const rows = [...expenses]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => [e.date, e.title, e.merchant, e.category, e.amount, e.paymentMethod]);
  return BOM + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

export function downloadExpensesCsv(expenses) {
  downloadFile(
    `spendsmart-expenses-${today()}.csv`,
    expensesToCsv(expenses),
    "text/csv;charset=utf-8"
  );
}