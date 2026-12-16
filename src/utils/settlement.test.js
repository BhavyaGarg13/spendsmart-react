
import { describe, it, expect } from 'vitest';
import { settleGroup } from './settlement';

describe('settlement', () => {
  it('plans two payments for a simple example', () => {
    const r = settleGroup(
      ['A', 'B', 'C'],
      [
        {
          amount: 800,
          paidBy: 'C',
          splitType: 'custom',
          participantIds: ['A', 'B', 'C'],
          shares: {
            A: 500,
            B: 300,
            C: 0
          }
        }
      ]
    );

    expect(r.transfers).toHaveLength(2);

    expect(
      r.transfers.reduce((s, x) => s + x.amount, 0)
    ).toBe(800);
  });

  it('keeps a 100 split three ways exactly balanced', () => {
    const r = settleGroup(
      ['A', 'B', 'C'],
      [
        {
          amount: 100,
          paidBy: 'A',
          splitType: 'equal',
          participantIds: ['A', 'B', 'C']
        }
      ]
    );

    expect(
      Object.values(r.balances).reduce((s, v) => s + v, 0)
    ).toBe(0);

    expect(r.transfers).toHaveLength(2);

    expect(
      r.transfers.reduce((s, x) => s + x.amount, 0)
    ).toBeCloseTo(66.66);
  });

  it('needs no payments for equal contributions', () => {
    const r = settleGroup(
      ['A', 'B'],
      [
        {
          amount: 100,
          paidBy: 'A',
          splitType: 'equal',
          participantIds: ['A', 'B']
        },
        {
          amount: 100,
          paidBy: 'B',
          splitType: 'equal',
          participantIds: ['A', 'B']
        }
      ]
    );

    expect(r.transfers).toEqual([]);
  });
});
