import assert from "node:assert/strict";
import { computeBalances, minimizeTransfers } from "./settlement.js";

const sum = (obj) => Object.values(obj).reduce((s, v) => s + v, 0);

// Apply the transfers and confirm everyone ends at exactly 0
function checkSettles(balances, transfers) {
  const after = { ...balances };
  for (const t of transfers) {
    after[t.from] += Math.round(t.amount * 100);
    after[t.to] -= Math.round(t.amount * 100);
  }
  assert.ok(Object.values(after).every((v) => v === 0), "balances not settled");
}

// 1. Example from the plan: A owes 500, B owes 300, C is owed 800
{
  const b = computeBalances(["A", "B", "C"], [
    { amount: 800, paidBy: "C", splitType: "custom", shares: { A: 500, B: 300, C: 0 } },
  ]);
  assert.equal(sum(b), 0);
  const t = minimizeTransfers(b);
  assert.equal(t.length, 2);
  checkSettles(b, t);
}

// 2. Rounding: 100 split 3 ways
{
  const b = computeBalances(["A", "B", "C"], [
    { amount: 100, paidBy: "A", splitType: "equal", participantIds: ["A", "B", "C"] },
  ]);
  assert.equal(sum(b), 0);
  checkSettles(b, minimizeTransfers(b));
}

// 3. Everyone paid the same amount: nothing to settle
{
  const e = (p) => ({ amount: 300, paidBy: p, splitType: "equal", participantIds: ["A", "B", "C"] });
  const b = computeBalances(["A", "B", "C"], [e("A"), e("B"), e("C")]);
  assert.equal(minimizeTransfers(b).length, 0);
}

// 4. A member who paid nothing and joined only one expense
{
  const b = computeBalances(["A", "B", "C", "D"], [
    { amount: 900, paidBy: "A", splitType: "equal", participantIds: ["A", "B", "C"] },
    { amount: 400, paidBy: "B", splitType: "equal", participantIds: ["B", "D"] },
  ]);
  assert.equal(sum(b), 0);
  checkSettles(b, minimizeTransfers(b));
}

// 5. A recorded payment (B pays A 300) reduces what B owes
{
  const b = computeBalances(["A", "B"], [
    { amount: 600, paidBy: "A", splitType: "equal", participantIds: ["A", "B"] },
    { amount: 300, paidBy: "B", splitType: "equal", participantIds: ["A"] },
  ]);
  assert.equal(Object.values(b).every((v) => v === 0), true);
}

console.log("All settlement tests passed");