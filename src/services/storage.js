export const PREFIX = 'spendsmart_';

export const storageKey = key =>
    `${PREFIX}${key}`;

export const getData = (key, fallback) => {
    try {
        const raw = localStorage.getItem(storageKey(key));

        return raw == null
            ? fallback
            : JSON.parse(raw);

    } catch (error) {
        void error;
        return fallback;
    }
};

export const saveData = (key, value) => {
    try {
        localStorage.setItem(
            storageKey(key),
            JSON.stringify(value)
        );

        return true;

    } catch (error) {
        void error;
        return false;
    }
};

export const removeData = key => {
    try {
        localStorage.removeItem(storageKey(key));

    } catch (error) {
        void error;
    }
};

export const clearUserKeys = id => {
    try {
        Object.keys(localStorage)
            .filter(k => k.startsWith(storageKey(`${id}:`)))
            .forEach(k => localStorage.removeItem(k));

    } catch (error) {
        void error;
    }
};