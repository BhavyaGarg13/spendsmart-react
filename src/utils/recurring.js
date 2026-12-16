
export const detectRecurring = (expenses = []) => {
  const groups = expenses.reduce((a, e) => {
    const key = (e.merchant || '').trim().toLowerCase();

    if (!key) return a;

    (a[key] ??= []).push(e);

    return a;
  }, {});

  return Object.values(groups)
    .map((items) => {
      const byMonth = {};

      items.forEach((e) => {
        const m = e.date?.slice(0, 7);

        if (!byMonth[m] || e.date > byMonth[m].date) {
          byMonth[m] = e;
        }
      });

      const chosen = Object.values(byMonth);

      const values = chosen
        .map((e) => Number(e.amount || 0))
        .sort((a, b) => a - b);

      const median =
        values.length % 2
          ? values[(values.length - 1) / 2]
          : (values[values.length / 2 - 1] +
              values[values.length / 2]) /
            2;

      return {
        merchant:
          chosen.at(-1)?.merchant || chosen[0]?.merchant,
        category: chosen.at(-1)?.category || 'Other',
        amount: median,
        months: chosen.length,
        values
      };
    })
    .filter(
      (r) =>
        r.months >= 3 &&
        r.values.every((v) => medianTolerance(v, r.amount))
    )
    .sort((a, b) => b.amount - a.amount);
};

const medianTolerance = (value, median) =>
  median === 0
    ? value === 0
    : Math.abs(value - median) / median <= 0.05;
