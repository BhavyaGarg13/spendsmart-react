
import { uid, today, monthKey, shiftMonth } from '../utils/format';
import { categorizeExpense } from '../utils/categorizeExpense';

const expense = (
  title,
  amount,
  merchant,
  date,
  paymentMethod = 'UPI'
) => ({
  id: uid(),
  title,
  amount,
  merchant,
  category: categorizeExpense(merchant),
  date,
  paymentMethod
});

export const makeDemoExpenses = () => {
  const now = new Date();
  const current = monthKey();
  const day = Math.max(1, now.getDate());

  const d = (n) => {
    const x = new Date(now);
    x.setDate(Math.max(1, day - n));
    return x.toLocaleDateString('en-CA');
  };

  const last = shiftMonth(current, -1);
  const prev = shiftMonth(current, -2);

  return [
    expense('Dinner', 850, 'Zomato', d(1)),
    expense('Cab to campus', 220, 'Uber', d(2)),
    expense('Netflix', 649, 'Netflix', d(3), 'Card'),
    expense('Groceries', 1400, 'Blinkit', d(4)),
    expense('Headphones', 2499, 'Amazon', d(5), 'Card'),
    expense('Mobile recharge', 299, 'Jio', d(7)),
    expense('Lunch', 320, 'Swiggy', d(9)),
    expense('Movie', 600, 'BookMyShow', d(11)),
    expense('Online course', 799, 'Udemy', `${last}-10`, 'Card'),
    expense('Netflix', 649, 'Netflix', `${last}-12`, 'Card'),
    expense('Dinner', 1200, 'Zomato', `${last}-15`),
    expense('Cab', 340, 'Ola', `${last}-18`),
    expense('Clothes', 1999, 'Myntra', `${last}-20`, 'Card'),
    expense('Medicines', 450, 'PharmEasy', `${last}-22`, 'UPI'),
    expense('Netflix', 649, 'Netflix', `${prev}-10`, 'Card'),
    expense('Groceries', 1650, 'BigBasket', `${prev}-12`),
    expense('Train ticket', 540, 'IRCTC', `${prev}-14`),
    expense('Lunch', 280, 'Swiggy', `${prev}-16`)
  ];
};

export const makeDemoBudgets = () => {
  const month = monthKey();

  return [
    {
      id: uid(),
      month,
      category: 'Food',
      limit: 1000
    },
    {
      id: uid(),
      month,
      category: 'Shopping',
      limit: 3000
    },
    {
      id: uid(),
      month,
      category: 'All',
      limit: 10000
    }
  ];
};

export const makeDemoGroup = (user) => {
  const members = [
    { id: user.id, name: user.name },
    { id: 'rahul', name: 'Rahul' },
    { id: 'priya', name: 'Priya' }
  ];

  const date = today();

  return {
    group: {
      id: uid(),
      name: 'Goa Trip',
      members
    },

    expenses: [
      {
        id: uid(),
        groupId: '__GROUP__',
        description: 'Hotel',
        amount: 6000,
        paidBy: 'rahul',
        splitType: 'equal',
        participantIds: members.map((m) => m.id),
        date
      },
      {
        id: uid(),
        groupId: '__GROUP__',
        description: 'Cab',
        amount: 1500,
        paidBy: user.id,
        splitType: 'equal',
        participantIds: members.map((m) => m.id),
        date
      },
      {
        id: uid(),
        groupId: '__GROUP__',
        description: 'Dinner',
        amount: 2400,
        paidBy: 'priya',
        splitType: 'equal',
        participantIds: members.map((m) => m.id),
        date
      }
    ]
  };
};
