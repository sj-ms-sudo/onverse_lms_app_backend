'use client';
import { useState } from 'react';
import type { AuthResponse } from '@app/shared';
import { api } from '../lib/api';
import { Editor } from './Editor';
import { Students } from './Students';
import { Videos } from './Videos';
import { clearToken, setToken } from '../lib/token';

const tabs = { Students, Roadmap: Editor, Videos };

// All panels stay mounted, so switching tabs never loses unsaved work.
function Shell() {
  const [tab, setTab] = useState('Students');
  return (
    <>
      <nav className="tabs">{Object.keys(tabs).map((t) => <button key={t} aria-current={t === tab ? 'page' : undefined} onClick={() => setTab(t)}>{t}</button>)}</nav>
      {Object.entries(tabs).map(([name, Panel]) => <div key={name} className="panel" hidden={name !== tab}><Panel /></div>)}
    </>
  );
}

export default function Admin() {
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token } = await api<AuthResponse>('/auth/login', { email: form.get('email'), password: form.get('password') });
      await setToken(token);
      await api('/admin/access');
      setSignedIn(true);
    } catch (err) {
      await clearToken();
      setError((err as Error).message);
    }
    setBusy(false);
  }

  if (signedIn) return <Shell />;
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <input name="email" type="email" required placeholder="Email" className="rounded border p-3" />
      <input name="password" type="password" required placeholder="Password" className="rounded border p-3" />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button disabled={busy} className="rounded bg-blue-700 p-3 text-white disabled:opacity-50">{busy ? 'Please wait…' : 'Log in'}</button>
    </form>
  );
}
