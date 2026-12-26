'use client';
import { useState } from 'react';
import { api } from './api';

const fields = { name: 'Full name', phone: 'Phone number', city: 'City', education: 'College or job', about: 'What you want to learn' };

export function Details({ initial }: { initial: Record<string, string | undefined> }) {
  const [msg, setMsg] = useState('');
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api('/me/details', Object.fromEntries(new FormData(e.currentTarget)), 'PUT');
      setMsg('Details saved');
    } catch (err) { setMsg((err as Error).message); }
  }
  return (
    <form onSubmit={save} className="card white stack">
      <h2 className="h2">About you</h2>
      {Object.entries(fields).map(([key, label]) => (
        <label key={key} className="flex flex-col gap-1">{label}<input name={key} defaultValue={initial[key] ?? ''} maxLength={300} type={key === 'phone' ? 'tel' : 'text'} className="input" /></label>
      ))}
      <button className="btn">Save details</button>
      <p role="status">{msg}</p>
    </form>
  );
}
