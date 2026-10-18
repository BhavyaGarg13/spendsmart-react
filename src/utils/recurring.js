export function detectRecurring(expenses) {
  const groups = {};
  for (const e of expenses) {
    const key = e.merchant?.trim().toLowerCase();
    if (!key) continue;
    (groups[key] ??= []).push(e);
  }

  const result = [];
  for (const list of Object.values(groups)) {
    const byMonth = {}; // keep the latest expense of each month
    list.forEach((e) => {
      const m = e.date.slice(0, 7);
      if (!byMonth[m] || e.date > byMonth[m].date) byMonth[m] = e;
    });
    const months = Object.keys(byMonth).sort();
    if (months.length < 3) continue;

    const sorted = months.map((m) => byMonth[m].amount).sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const similar = months.filter((m) => Math.abs(byMonth[m].amount - median) <= median * 0.05);
    if (similar.length < 3) continue;

    const latest = byMonth[similar[similar.length - 1]];
    result.push({
      merchant: latest.merchant,
      category: latest.category,
      amount: median,
      months: similar.length,
    });
  }
  return result.sort((a, b) => b.amount - a.amount);
}