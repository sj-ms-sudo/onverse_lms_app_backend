'use client';
import Link from 'next/link';
import { useData } from '../../lib/useData';
import { Dock } from '../../lib/Dock';
import { taskState } from '../../lib/taskState';
import type { OfflineTask } from '../../lib/types';

export default function Page() {
  const { data, status } = useData<OfflineTask[]>('/me/tasks');
  return (
    <div className="stack">
      <h1 className="title">Tasks</h1>
      {status}
      {data && !data.length && <p>No tasks right now.</p>}
      {data?.map((t) => (
        <Link key={t._id} href={`/task?id=${t._id}`} className="card lilac stack">
          <b className="h2">{t.title}</b>
          <span>{taskState(t)}</span>
          {t.dueDate && <span className="muted">Due {new Date(t.dueDate).toLocaleDateString('en-IN')}</span>}
        </Link>
      ))}
      <Dock active="Tasks" />
    </div>
  );
}
