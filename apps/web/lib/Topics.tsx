'use client';
import Link from 'next/link';
import type { TopicSummary } from './types';
import { useData } from './useData';

export function Topics() {
  const { data, status } = useData<TopicSummary[]>('/learn/topics');
  if (status || !data) return status;
  if (!data.length) return <p>No lessons yet.</p>;
  const next = data.find((t) => t.done < t.total) ?? data[0];
  return (
    <>
      {[next, ...data.filter((t) => t !== next)].map((t) => (
        <Link key={t.id} href={`/roadmap?topic=${t.id}`} className={`card stack ${t === next ? 'lilac' : 'mint'}`}>
          <span className="flex justify-between gap-3">
            <span><b className="h2">{t.title}</b><span className="muted block">{t.description}</span></span>
            <span className={`sphere ${t === next ? 'current' : ''}`}>{Math.min(t.done + 1, t.total)}</span>
          </span>
          <span className="flex items-center justify-between"><span className={t === next ? 'h2' : ''}>{t.done} of {t.total} done</span>{t === next && <span className="btn">Continue</span>}</span>
        </Link>
      ))}
    </>
  );
}
