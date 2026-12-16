
const paise = (n) => Math.round(Number(n || 0) * 100);

export const computeBalances = (memberIds, expenses) => {
  const balances = Object.fromEntries(
    memberIds.map((id) => [id, 0])
  );

  expenses.forEach((exp) => {
    if (exp.isSettlement !== undefined || exp.amount) {
      const total = paise(exp.amount);

      balances[exp.paidBy] =
        (balances[exp.paidBy] || 0) + total;

      const ids = exp.participantIds?.length
        ? exp.participantIds
        : memberIds;

      const shares =
        exp.splitType === 'custom'
          ? ids.map((id) => paise(exp.shares?.[id] ?? 0))
          : ids.map(
              (_, i) =>
                Math.floor(total / ids.length) +
                (i < total % ids.length ? 1 : 0)
            );

      ids.forEach((id, i) => {
        balances[id] = (balances[id] || 0) - shares[i];
      });
    }
  });

  return balances;
};

export const minimizeTransfers = (balances) => {
  const debtors = Object.entries(balances)
    .filter(([, v]) => v < 0)
    .map(([id, amount]) => ({
      id,
      amount: -amount
    }))
    .sort(
      (a, b) =>
        b.amount - a.amount || a.id.localeCompare(b.id)
    );

  const creditors = Object.entries(balances)
    .filter(([, v]) => v > 0)
    .map(([id, amount]) => ({
      id,
      amount
    }))
    .sort(
      (a, b) =>
        b.amount - a.amount || a.id.localeCompare(b.id)
    );

  const out = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(
      debtors[i].amount,
      creditors[j].amount
    );

    if (amount > 0) {
      out.push({
        from: debtors[i].id,
        to: creditors[j].id,
        amount: amount / 100
      });
    }

    debtors[i].amount -= amount;
    creditors[j].amount -= amount;

    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return out;
};

export const settleGroup = (memberIds, expenses) => {
  const paiseBalances = computeBalances(memberIds, expenses);

  return {
    balances: Object.fromEntries(
      Object.entries(paiseBalances).map(([id, v]) => [
        id,
        v / 100
      ])
    ),

    transfers: minimizeTransfers(paiseBalances)
  };
};
