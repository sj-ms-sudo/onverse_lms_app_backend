'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { AuthResponse } from '@app/shared';
import { api } from './api';
import { setToken } from './token';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const title = mode === 'login' ? 'Log in' : 'Sign up';

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token } = await api<AuthResponse>(`/auth/${mode}`, {
        email: form.get('email'),
        password: form.get('password'),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      await setToken(token);
      router.replace('/');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      <input name="email" type="email" required placeholder="Email" className="rounded border p-3" />
      <input name="password" type="password" required minLength={8} placeholder="Password" className="rounded border p-3" />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button disabled={busy} className="rounded bg-blue-700 p-3 text-white disabled:opacity-50">{busy ? 'Please wait…' : title}</button>
      <Link href={mode === 'login' ? '/signup' : '/login'} className="underline">
        {mode === 'login' ? 'Create an account' : 'I already have an account'}
      </Link>
    </form>
  );
}
