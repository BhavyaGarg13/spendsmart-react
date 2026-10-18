import { monthKey, monthLabel, today } from "./format";

const rs = (v) =>
  "Rs. " + new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

export async function downloadReportPdf({ expenses, userName, month }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const rows = expenses
    .filter((e) => monthKey(e.date) === month)
    .sort((a, b) => a.date.localeCompare(b.date));
  const total = rows.reduce((s, e) => s + e.amount, 0);
  let y = 20;
  const ensure = (need = 8) => {
    if (y + need > H - 15) { doc.addPage(); y = 20; }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("SpendSmart Report", 14, y);
  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${userName}  |  ${monthLabel(month)}  |  Generated ${today()}`, 14, y);
  y += 6;
  doc.line(14, y, W - 14, y);
  y += 8;

  doc.setFontSize(11);
  doc.text(`Total spent: ${rs(total)}`, 14, y);
  y += 6;
  doc.text(`Transactions: ${rows.length}`, 14, y);
  y += 10;

  if (!rows.length) {
    doc.text("No expenses recorded for this month.", 14, y);
    doc.save(`spendsmart-report-${month}.pdf`);
    return;
  }

  const cats = {};
  rows.forEach((e) => { cats[e.category] = (cats[e.category] ?? 0) + e.amount; });
  doc.setFont("helvetica", "bold");
  doc.text("By category", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  Object.entries(cats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([c, v]) => {
      ensure();
      doc.text(c, 14, y);
      doc.text(`${rs(v)}  (${Math.round((v / total) * 100)}%)`, W - 14, y, { align: "right" });
      y += 6;
    });
  y += 6;

  ensure(20);
  doc.setFont("helvetica", "bold");
  doc.text("Transactions", 14, y);
  y += 7;
  doc.setFontSize(9);
  doc.text("Date", 14, y);
  doc.text("Title", 40, y);
  doc.text("Category", 110, y);
  doc.text("Amount", W - 14, y, { align: "right" });
  y += 5;
  doc.line(14, y, W - 14, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  rows.forEach((e) => {
    ensure();
    doc.text(e.date, 14, y);
    doc.text(String(e.title).slice(0, 38), 40, y);
    doc.text(e.category, 110, y);
    doc.text(rs(e.amount), W - 14, y, { align: "right" });
    y += 6;
  });

  doc.save(`spendsmart-report-${month}.pdf`);
}