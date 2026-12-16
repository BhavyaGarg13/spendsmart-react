import { monthKey, shiftMonth } from './format';

export const lastMonths = (count) => {
    const current = monthKey();

    return Array.from(
        { length: count },
        (_, i) => shiftMonth(current, count - 1 - i)
    );
};

export const monthlyTotals = (expenses, months = lastMonths(6)) => {
    return months.map(month => ({
        month,
        total: expenses
            .filter(e => e.date?.startsWith(month))
            .reduce((s, e) => s + Number(e.amount || 0), 0)
    }));
};

export const categoryTotals = (expenses, month) => {
    return expenses
        .filter(e => e.date?.startsWith(month))
        .reduce((a, e) => {
            a[e.category] = (a[e.category] || 0) + Number(e.amount || 0);

            return a;
        }, {});
};

export const topMerchants = (expenses, months = lastMonths(6)) => {
    return Object.values(
        expenses
            .filter(e => months.includes(e.date?.slice(0, 7)))
            .reduce((a, e) => {
                const key = (e.merchant || 'Unknown').trim().toLowerCase();

                a[key] ??= {
                    merchant: e.merchant || 'Unknown',
                    count: 0,
                    total: 0
                };

                a[key].count++;
                a[key].total += Number(e.amount || 0);

                return a;
            }, {})
    ).sort((a, b) => b.total - a.total);
};

export const spentToDate = (expenses, month, day, category) => {
    return expenses
        .filter(e =>
            e.date?.startsWith(month) &&
            Number(e.date.slice(8, 10)) <= day &&
            (!category || e.category === category)
        )
        .reduce((s, e) => s + Number(e.amount || 0), 0);
};

export const shortMonth = (key) => {
    return new Intl.DateTimeFormat('en-IN', {
        month: 'short'
    }).format(
        new Date(
            Number(key.slice(0, 4)),
            Number(key.slice(5, 7)) - 1,
            1
        )
    );
};