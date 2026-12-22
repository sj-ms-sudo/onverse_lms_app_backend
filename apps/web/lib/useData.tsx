'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

export function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    api<T>(path).then(setData).catch((e: Error) => setError(e.message));
  }, [path]);
  useEffect(load, [load]);
  const status = error ? (
    <p role="alert">{error} <button onClick={load} className="underline">Retry</button></p>
  ) : data === undefined ? <p>Loading…</p> : null;
  return { data, status };
}
