'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Student = { _id: string; email: string; paid: boolean };

export function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [msg, setMsg] = useState('');
  const load = async () => setStudents(await api<Student[]>('/admin/students'));
  const run = (action: () => Promise<unknown>, done = 'Saved') =>
    action().then(load).then(() => setMsg(done), (e: Error) => setMsg(e.message));
  useEffect(() => { void run(async () => {}, ''); }, []);

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    void run(async () => { await api('/admin/students', data); form.reset(); }, 'Student added');
  }

  return (
    <section className="mb-8 flex flex-col gap-3">
      <h2 className="text-xl font-bold">Students</h2>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
        <input name="password" required minLength={8} placeholder="Password" className="rounded border p-2" />
        <button className="rounded border px-3 py-2">Add student</button>
      </form>
      <p role="status">{msg}</p>
      {students.map((s) => (
        <div key={s._id} className="flex flex-wrap items-center gap-3">
          <span className="flex-1"><b>{(s as any).details?.name || s.email}</b><small className="block">{[s.email, ...['phone', 'city', 'education', 'about'].map((k) => (s as any).details?.[k])].filter(Boolean).join(', ')}</small></span>
          <label><input type="checkbox" checked={s.paid} onChange={(e) => void run(() => api(`/admin/students/${s._id}`, { paid: e.target.checked }, 'PUT'))} /> Paid</label>
          <button className="rounded border px-2 py-1" onClick={() => confirm(`Delete ${s.email}?`) && void run(() => api(`/admin/students/${s._id}`, undefined, 'DELETE'), 'Deleted')}>Delete</button>
        </div>
      ))}
    </section>
  );
}
