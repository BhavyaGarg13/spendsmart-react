
import { useCallback, useEffect, useState } from 'react';
import { fetchJson } from '../services/http';
import { getData, saveData } from '../services/storage';

export default function useExchangeRates() {
  const cached = getData('rates:INR', null);

  const fresh = cached && Date.now() - cached.savedAt < 21600000;

  const [data, setData] = useState(fresh ? cached : null);
  const [status, setStatus] = useState(fresh ? 'ready' : 'loading');
  const [error, setError] = useState('');

  const refresh = useCallback(
    async (force = false) => {
      if (!force && fresh) return;

      const controller = new AbortController();

      setStatus('loading');
      setError('');

      try {
        const result = await fetchJson(
          'https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP',
          { signal: controller.signal }
        );

        const next = {
          rates: result.rates,
          date: result.date,
          savedAt: Date.now()
        };

        saveData('rates:INR', next);
        setData(next);
        setStatus('ready');
      } catch (e) {
        if (e.name !== 'AbortError') {
          setError('Could not reach the rates service. Check your connection.');
          setStatus('error');

          if (cached) {
            setData(cached);
          }
        }
      }

      return () => controller.abort();
    },
    [fresh, cached]
  );

  useEffect(() => {
    let clean;

    refresh().then((x) => {
      clean = x;
    });

    return () => clean?.();
  }, [refresh]);

  return {
    data,
    status,
    error,
    refresh: () => refresh(true)
  };
}
