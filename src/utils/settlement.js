// Money is handled in integer paise (1 rupee = 100 paise) to avoid float errors.
// Balance sign: positive = the member is owed money, negative = the member owes money.

const toPaise = (rupees) => Math.round(Number(rupees) * 100);

function splitShares(expense, totalPaise) {
  // Custom split: expense.shares = { memberId: amountInRupees }
  if (expense.splitType === "custom" && expense.shares) {
    const shares = Object.fromEntries(
      Object.entries(expense.shares).map(([id, v]) => [id, toPaise(v)])
    );
    // If rounding left a small gap, put it on the first share so totals still match
    const ids = Object.keys(shares);
    const diff = totalPaise - ids.reduce((s, id) => s + shares[id], 0);
    if (ids.length && diff !== 0) shares[ids[0]] += diff;
    return shares;
  }

  // Equal split: spread any leftover paise one by one across participants
  const ids = expense.participantIds;
  const base = Math.floor(totalPaise / ids.length);
  let remainder = totalPaise - base * ids.length;
  return Object.fromEntries(
    ids.map((id) => [id, base + (remainder-- > 0 ? 1 : 0)])
  );
}

// Returns { memberId: balanceInPaise }. The values always sum to 0.
export function computeBalances(memberIds, expenses) {
  const balances = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const e of expenses) {
    const total = toPaise(e.amount);
    balances[e.paidBy] = (balances[e.paidBy] ?? 0) + total;
    for (const [id, share] of Object.entries(splitShares(e, total))) {
      balances[id] = (balances[id] ?? 0) - share;
    }
  }
  return balances;
}

// Greedy matching: biggest debtor pays biggest creditor.
// Returns [{ from, to, amount }] with amounts in rupees.
export function minimizeTransfers(balances) {
  const creditors = [];
  const debtors = [];
  for (const [id, b] of Object.entries(balances)) {
    if (b > 0) creditors.push({ id, amt: b });
    else if (b < 0) debtors.push({ id, amt: -b });
  }
  const byAmount = (a, b) => b.amt - a.amt || a.id.localeCompare(b.id);
  creditors.sort(byAmount);
  debtors.sort(byAmount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    transfers.push({ from: debtors[i].id, to: creditors[j].id, amount: pay / 100 });
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt === 0) i++;
    if (creditors[j].amt === 0) j++;
  }
  return transfers;
}

// Convenience for pages: balances in rupees plus the suggested transfers.
export function settleGroup(memberIds, expenses) {
  const paise = computeBalances(memberIds, expenses);
  return {
    balances: Object.fromEntries(
      Object.entries(paise).map(([id, v]) => [id, v / 100])
    ),
    transfers: minimizeTransfers(paise),
  };
}