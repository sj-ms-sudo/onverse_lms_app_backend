'use client';
import Link from 'next/link';
import type { TopicSummary } from '@app/shared';
import { useData } from './useData';

export function Topics() {
  const { data, status } = useData<TopicSummary[]>('/student/topics');
  if (status || !data) return status;
  if (!data.length) return <p>No topics yet.</p>;
  return data.map((t) => (
    <Link key={t.id} href={`/roadmap?topic=${t.id}`} className="block rounded border p-3">
      <b>{t.title}</b><p>{t.description}</p><p>{t.done} of {t.total} done</p>
    </Link>
  ));
}
