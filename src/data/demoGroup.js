import { today } from "../utils/format";

export function demoGroup(userId, userName) {
  const rahul = crypto.randomUUID();
  const priya = crypto.randomUUID();
  const groupId = crypto.randomUUID();
  const all = [userId, rahul, priya];

  const group = {
    id: groupId,
    name: "Goa Trip",
    members: [
      { id: userId, name: userName },
      { id: rahul, name: "Rahul" },
      { id: priya, name: "Priya" },
    ],
  };

  const make = (description, amount, paidBy) => ({
    id: crypto.randomUUID(),
    groupId,
    description,
    amount,
    paidBy,
    splitType: "equal",
    participantIds: all,
    date: today(),
  });

  return {
    group,
    expenses: [
      make("Hotel", 6000, rahul),
      make("Cab", 1500, userId),
      make("Dinner", 2400, priya),
    ],
  };
}