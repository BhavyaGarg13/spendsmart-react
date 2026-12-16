export const today = () => {
    const d = new Date();
    return d.toLocaleDateString('en-CA');
};

export const monthKey = (iso) => {
    return String(iso || today()).slice(0, 7);
};

export const shiftMonth = (key, delta) => {
    const [y, m] = key.split('-').map(Number);

    const d = new Date(y, m - 1 + delta, 1);

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const prevMonthKey = (key) => {
    return shiftMonth(key, -1);
};

export const monthLabel = (key) => {
    const [y, m] = key.split('-').map(Number);

    return new Intl.DateTimeFormat('en-IN', {
        month: 'long',
        year: 'numeric'
    }).format(new Date(y, m - 1, 1));
};

export const daysLeftInMonth = (key) => {
    const now = new Date();

    if (key !== monthKey()) {
        return 0;
    }

    return new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
    ).getDate() - now.getDate();
};

export const formatCurrency = (amount = 0, currency = 'INR') => {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
};

export const formatCompact = (n) => {
    const v = Number(n) || 0;

    return Math.abs(v) >= 1000000
        ? `${(v / 1000000).toFixed(1)}m`
        : Math.abs(v) >= 1000
            ? `${(v / 1000).toFixed(1)}k`
            : String(Math.round(v));
};

export const uid = () => {
    return globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};