import { describe, it, expect, vi } from 'vitest';
import { fetchJson } from './http';

describe('fetchJson', () => {

    it('retries a network failure then succeeds', async () => {

        const fetcher = vi.spyOn(globalThis, 'fetch')
            .mockRejectedValueOnce(new Error('offline'))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ ok: true })
            });

        await expect(
            fetchJson('/x', { delay: 0 })
        ).resolves.toEqual({ ok: true });

        expect(fetcher).toHaveBeenCalledTimes(2);

        fetcher.mockRestore();

    });

    it('does not retry a 404', async () => {

        const fetcher = vi.spyOn(globalThis, 'fetch')
            .mockResolvedValue({
                ok: false,
                status: 404
            });

        await expect(
            fetchJson('/x', { delay: 0 })
        ).rejects.toThrow('404');

        expect(fetcher).toHaveBeenCalledTimes(1);

        fetcher.mockRestore();

    });

    it('gives up after retries on a 500', async () => {

        const fetcher = vi.spyOn(globalThis, 'fetch')
            .mockResolvedValue({
                ok: false,
                status: 500
            });

        await expect(
            fetchJson('/x', {
                delay: 0,
                retries: 2
            })
        ).rejects.toThrow('500');

        expect(fetcher).toHaveBeenCalledTimes(3);

        fetcher.mockRestore();

    });

});