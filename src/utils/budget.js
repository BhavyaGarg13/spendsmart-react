export const budgetStatus = (
    budgets = [],
    expenses = [],
    month
) =>
    budgets
        .filter(b => b.month === month)
        .map(b => {
            const relevant = expenses.filter(
                e =>
                    e.date?.startsWith(month) &&
                    (b.category === 'All' || e.category === b.category)
            );

            const spent = relevant.reduce(
                (s, e) => s + Number(e.amount || 0),
                0
            );

            const pct = b.limit
                ? (spent / b.limit) * 100
                : 0;

            return {
                ...b,
                spent,
                remaining: b.limit - spent,
                pct,
                status:
                    pct > 100
                        ? 'over'
                        : pct >= 80
                            ? 'warn'
                            : 'ok'
            };
        });