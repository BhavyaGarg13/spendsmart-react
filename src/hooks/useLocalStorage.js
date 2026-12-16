
import { useCallback, useEffect, useRef, useState } from 'react';
import { getData, saveData } from '../services/storage';

export default function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() =>
    getData(key, fallback)
  );

  const keyRef = useRef(key);
  const skipPersist = useRef(false);

  useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key;
      skipPersist.current = true;
      setValue(getData(key, fallback));
    }
  }, [key, fallback]);

  useEffect(() => {
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }

    saveData(key, value);
  }, [key, value]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === `spendsmart_${key}`) {
        setValue(getData(key, fallback));
      }
    };

    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [key, fallback]);

  const set = useCallback((next) => {
    setValue((current) =>
      typeof next === 'function' ? next(current) : next
    );
  }, []);

  return [value, set];
}
