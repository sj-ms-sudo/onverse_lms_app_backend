'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { Dock } from '../../lib/Dock';
import { Prompts } from '../../lib/Media';
import { useData } from '../../lib/useData';
import type { Video } from '../../lib/types';

function Watch() {
  const id = useSearchParams().get('id') ?? '';
  const video = useData<Video>(`/me/videos/${id}`);
  const link = useData<{ embedUrl: string }>(`/me/videos/${id}/playback`);
  const box = useRef<HTMLDivElement>(null);
  const [big, setBig] = useState(false);
  const [ratio, setRatio] = useState(16 / 9);
  // iPhone has no element fullscreen, so fall back to covering the page.
  const full = () => (box.current?.requestFullscreen ? box.current.requestFullscreen().catch(() => setBig(true)) : setBig(true));
  return (
    <div className="stack">
      <Link href="/courses" className="pill">All courses</Link>
      {link.status}
      {video.data?.thumbnailUrl && <img src={video.data.thumbnailUrl} alt="" hidden onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 16 / 9)} />}
      {link.data && (
        <>
          <div ref={box} className={big ? 'player big' : 'player'} style={{ '--r': ratio } as React.CSSProperties}>
            <iframe src={link.data.embedUrl} title={video.data?.title ?? 'Lesson video'} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture" />
            {big && <button className="pill close" onClick={() => setBig(false)}>Close</button>}
          </div>
          <button className="pill" onClick={full}>Full screen</button>
        </>
      )}
      {video.status}
      {video.data && <><h1 className="h2">{video.data.title}</h1>{video.data.description && <p>{video.data.description}</p>}<Prompts prompts={video.data.prompts ?? []} /></>}
      <Dock active="Courses" />
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Watch /></Suspense>;
}
