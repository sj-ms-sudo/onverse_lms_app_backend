'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import type { RoadmapNode } from '@app/shared';
import { useData } from '../../lib/useData';

function Roadmap() {
  const topic = useSearchParams().get('topic');
  const { data, status } = useData<RoadmapNode[]>(`/student/topics/${topic}`);
  if (status || !data) return status;
  return (
    <div className="flex flex-col gap-2">
      <Link href="/" className="underline">Dashboard</Link>
      {!data.length && <p>No lessons yet.</p>}
      {data.map((n) => n.status === 'locked'
        ? <p key={n.id} className="rounded border p-3 opacity-50">{n.moduleTitle}: {n.title} (locked)</p>
        : <Link key={n.id} href={`/node?id=${n.id}`} className="rounded border p-3">{n.moduleTitle}: {n.title} ({n.status})</Link>)}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Roadmap /></Suspense>;
}
