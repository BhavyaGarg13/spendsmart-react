import { describe, it, expect } from 'vitest';
import { categorizeExpense } from './categorizeExpense';

describe('categorizeExpense', () => {

    it('matches known merchants case-insensitively', () => {

        expect(categorizeExpense('ZOMATO')).toBe('Food');

        expect(categorizeExpense('IRCTC')).toBe('Transport');

    });

    it('returns Other for empty unknown values', () => {

        expect(categorizeExpense('')).toBe('Other');

        expect(categorizeExpense('Unknown Store')).toBe('Other');

    });

    it('uses whole-word matching', () => {

        expect(categorizeExpense('Ola cabs')).toBe('Transport');

        expect(categorizeExpense('Coca Cola')).toBe('Other');

    });

});