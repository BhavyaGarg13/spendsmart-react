import { describe, it, expect } from 'vitest';
import { budgetStatus } from './budget';

describe('budgetStatus', () => {

    const expenses = [
        {
            amount: 900,
            category: 'Food',
            date: '2026-10-10'
        },
        {
            amount: 200,
            category: 'Shopping',
            date: '2026-10-10'
        },
        {
            amount: 500,
            category: 'Food',
            date: '2026-09-10'
        }
    ];

    it('only uses the selected month and sets warning/over states', () => {

        const rows = budgetStatus(
            [
                {
                    id: 'a',
                    month: '2026-10',
                    category: 'Food',
                    limit: 1000
                },
                {
                    id: 'b',
                    month: '2026-10',
                    category: 'Shopping',
                    limit: 100
                },
                {
                    id: 'c',
                    month: '2026-10',
                    category: 'All',
                    limit: 1100
                },
                {
                    id: 'd',
                    month: '2026-09',
                    category: 'Food',
                    limit: 1
                }
            ],
            expenses,
            '2026-10'
        );

        expect(
            rows.find(x => x.category === 'Food').status
        ).toBe('warn');

        expect(
            rows.find(x => x.category === 'Shopping').status
        ).toBe('over');

        expect(
            rows.find(x => x.category === 'All').spent
        ).toBe(1100);

        expect(rows).toHaveLength(3);

    });

});