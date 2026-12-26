'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '../../lib/api';
import { clearToken, setToken } from '../../lib/token';

export default function Page() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token } = await api<{ token: string }>('/auth/login', { email: String(form.get('email')).trim(), password: form.get('password') });
      await setToken(token);
      const me = await api<{ role: string }>('/auth/me');
      if (me.role !== 'student') { await clearToken(); throw new Error('This app is for students. Staff sign in on the admin panel.'); }
      router.replace('/');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="stack">
      <div className="art" aria-hidden />
      <h1 className="title">Log in</h1>
      <input name="email" type="email" required autoCapitalize="none" autoComplete="email" placeholder="Email" aria-label="Email" className="input" />
      <input name="password" type="password" required autoComplete="current-password" placeholder="Password" aria-label="Password" className="input" />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button disabled={busy} className="btn">{busy ? 'Please wait…' : 'Log in'}</button>
      <p className="muted">Log in with your email and password.</p>
    </form>
  );
}
