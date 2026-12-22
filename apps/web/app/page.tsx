'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { Me } from '@app/shared';
import { api, ApiError } from '../lib/api';
import { clearToken } from '../lib/token';
import { Topics } from '../lib/Topics';
import { StatsPanel } from '../lib/Stats';

export default function Home() {
  const router = useRouter();
  const [me, setMe] = useState<Me>();
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api<Me>('/auth/me').then(setMe).catch(async (e) => {
      if (e instanceof ApiError && e.status === 401) {
        await clearToken();
        router.replace('/login');
      } else setError('Could not reach the server.');
    });
  }, [router]);
  useEffect(load, [load]);

  if (error) return <p role="alert">{error} <button onClick={load} className="underline">Retry</button></p>;
  if (!me) return <p>Loading…</p>;

  const logout = async () => { await clearToken(); router.replace('/login'); };
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold">{me.paid ? 'Dashboard' : 'Locked'}</h1>
      {me.paid ? <><StatsPanel /><Topics /></> : <p>Your account doesn’t have access yet.</p>}
      <button onClick={logout} className="self-start underline">Log out</button>
    </div>
  );
}
