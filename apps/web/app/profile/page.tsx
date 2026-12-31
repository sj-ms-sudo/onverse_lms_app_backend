'use client';
import { Details } from '../../lib/Details';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '../../lib/api';
import { clearToken } from '../../lib/token';
import { useData } from '../../lib/useData';
import { Dock } from '../../lib/Dock';
import { Mascot } from '../../lib/Mascot';
import { SoundSwitch } from '../../lib/SoundSwitch';
import type { Profile } from '../../lib/types';

function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api('/auth/change-password', { current: f.get('current'), next: f.get('next') });
      setMsg('Password changed.');
      setOpen(false);
    } catch (err) { setMsg((err as Error).message); }
  }
  return (
    <>
      {msg && <p role="status">{msg}</p>}
      {!open ? <button onClick={() => setOpen(true)} className="pill">Change password</button> : (
        <form onSubmit={submit} className="stack">
          <input name="current" type="password" required placeholder="Current password" aria-label="Current password" className="input" />
          <input name="next" type="password" required minLength={6} placeholder="New password" aria-label="New password" className="input" />
          <button className="btn">Save password</button>
        </form>
      )}
    </>
  );
}

export default function Page() {
  const router = useRouter();
  const { data, status } = useData<Profile>('/me/profile');
  return (
    <div className="stack">
      <Mascot v="c" head className="w-28" />
      <h1 className="title">{data?.name ?? 'Profile'}</h1>
      {status}
      {data?.email && <p className="muted">{data.email}</p>}
      {data && <Details initial={data.details ?? {}} />}
      <SoundSwitch />
      <ChangePassword />
      <button className="pill" onClick={async () => { await clearToken(); router.replace('/login'); }}>Log out</button>
      <Dock active="Profile" />
    </div>
  );
}
