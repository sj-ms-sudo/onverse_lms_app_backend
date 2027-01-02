'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import type { RoadmapNode, TopicSummary } from '../../lib/types';
import { useData } from '../../lib/useData';
import { Mascot } from '../../lib/Mascot';
import { Dock } from '../../lib/Dock';
import { Scenery } from '../../lib/Scenery';

const X = [68, 40, 24, 40, 68, 76];
const STEP = 128;
const toCurrent = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'center' });

function Roadmap({ topic, topics }: { topic: string; topics: TopicSummary[] }) {
  const { data, status } = useData<RoadmapNode[]>(`/learn/topics/${topic}`);
  if (status || !data) return <>{status}<Dock active="Roadmap" /></>;
  const current = data.find((n) => n.status === 'open');
  const done = data.filter((n) => n.status === 'done').length;
  const height = Math.max(data.length * STEP + 80, 480);
  const y = (i: number) => height - 90 - i * STEP;
  const at = (i: number) => X[i % X.length];
  const leg = (i: number) => `M${at(i)} ${y(i)}C${at(i)} ${y(i) - STEP / 2},${at(i + 1)} ${y(i + 1) + STEP / 2},${at(i + 1)} ${y(i + 1)}`;
  return (
    <div className="stack">
      {topics.length > 1 && (
        <nav aria-label="Roadmaps" className="flex gap-2 overflow-x-auto">
          {topics.map((t) => <Link key={t.id} href={`/roadmap?topic=${t.id}`} aria-current={t.id === topic ? 'page' : undefined} className="pill flex-none aria-[current]:underline">{t.title}</Link>)}
        </nav>
      )}
      <header className="card cobalt stack">
        <h1 className="title">{(current ?? data[0])?.moduleTitle ?? 'Roadmap'}</h1>
        <div className="bar"><i style={{ width: `${data.length ? (100 * done) / data.length : 0}%` }} /></div>
      </header>
      {!data.length ? <p>No lessons yet.</p> : (
        <div className="flex items-center gap-3">
          <Mascot v="b" className="w-20 flex-none" />
          <p className="card rose">{done === data.length ? 'You finished every step.' : `${data.length - done} ${data.length - done === 1 ? 'step' : 'steps'} to go`}</p>
        </div>
      )}
      <div className="map forest" style={{ height }}>
        <Scenery height={height} />
        <svg className="trail" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
          {data.slice(1).map((n, i) => (
            <g key={n.id}>
              <path d={leg(i)} vectorEffect="non-scaling-stroke" strokeWidth="34" strokeLinecap="round" stroke="#A9762F" />
            </g>
          ))}
          {data.slice(1).map((n, i) => (
            <path key={n.id} d={leg(i)} vectorEffect="non-scaling-stroke" strokeWidth="26" strokeLinecap="round" stroke={data[i].status === 'done' ? '#FFD45C' : '#EBC27A'} />
          ))}
        </svg>
        {data.map((n, i) => {
          const state = n === current ? 'current' : n.status;
          const last = i === data.length - 1;
          const inner = (
            <>
              <span className={`sphere ${state} ${last ? 'hex' : ''}`}>
                {n.status === 'locked' && last ? (
                  <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
                    <path d="M10 15v-4a6 6 0 0112 0v4" fill="none" stroke="#9DB4F5" strokeWidth="4" strokeLinecap="round" />
                    <rect x="5" y="13" width="22" height="17" rx="8" fill="#4E7BFF" />
                    <rect x="8" y="15" width="16" height="5" rx="2.5" fill="#fff" opacity=".3" />
                    <path d="M16 19.5a2.5 2.5 0 011.2 4.7V26h-2.4v-1.8a2.5 2.5 0 011.2-4.7z" fill="#FFB08A" />
                  </svg>
                ) : i + 1}
              </span>
              {n.status === 'done' && <span className="text-[#FF643D]" aria-hidden>★★★</span>}
              <span className="tag">{n.title}</span>
              {n === current && <span className={`btn ${at(i) > 50 ? 'before' : 'after'}`}>Start step {i + 1}</span>}
            </>
          );
          const props = { className: 'stop', style: { left: `${at(i)}%`, top: y(i) }, 'aria-label': `${n.moduleTitle}: ${n.title} (${n.status})` };
          return n.status === 'locked'
            ? <div key={n.id} role="group" {...props}>{inner}</div>
            : <Link key={n.id} ref={n === current ? toCurrent : undefined} href={`/node?id=${n.id}`} {...props}>{inner}</Link>;
        })}
      </div>
      <Dock active="Roadmap" />
    </div>
  );
}

function Current() {
  const param = useSearchParams().get('topic');
  const { data, status } = useData<TopicSummary[]>('/learn/topics');
  const topic = param ?? (data?.find((t) => t.done < t.total) ?? data?.[0])?.id;
  if (!status && topic && data) return <Roadmap key={topic} topic={topic} topics={data} />;
  return <>{status || <p>No roadmap yet.</p>}<Dock active="Roadmap" /></>;
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Current /></Suspense>;
}
