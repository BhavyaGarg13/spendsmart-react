import { describe, it, expect } from 'vitest';
import { detectRecurring } from './recurring';

const e = (merchant, amount, date) => ({
    merchant,
    amount,
    date,
    category: 'Entertainment'
});

describe('detectRecurring', () => {

    it('detects three similar monthly payments', () => {

        expect(
            detectRecurring([
                e(' Netflix ', 649, '2026-08-02'),
                e('netflix', 649, '2026-09-02'),
                e('NETFLIX', 650, '2026-10-02')
            ])[0].months
        ).toBe(3);

    });

    it('ignores two months and outliers', () => {

        expect(
            detectRecurring([
                e('Netflix', 649, '2026-09-02'),
                e('Netflix', 649, '2026-10-02')
            ])
        ).toHaveLength(0);

        expect(
            detectRecurring([
                e('Netflix', 100, '2026-08-02'),
                e('Netflix', 649, '2026-09-02'),
                e('Netflix', 649, '2026-10-02')
            ])
        ).toHaveLength(0);

    });

});