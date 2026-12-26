'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Video } from './types';

export function VideoList({ videos }: { videos: Video[] }) {
  return (
    <div className="grid-v">
      {videos.map((v) => (
        <Link key={v._id} href={`/video?id=${v._id}`} className="vid">
          <span className="thumb">{v.thumbnailUrl ? <img src={v.thumbnailUrl} alt="" loading="lazy" /> : '▶'}</span>
          <span><b>{v.title}</b>{!!v.durationSeconds && <small>{Math.ceil(v.durationSeconds / 60)} min</small>}</span>
        </Link>
      ))}
    </div>
  );
}

export function Prompts({ prompts }: { prompts: { title: string; text: string; group?: string }[] }) {
  const [msg, setMsg] = useState<{ i: number; t: string }>();
  if (!prompts.length) return null;
  const copy = (text: string, i: number) => navigator.clipboard.writeText(text).then(() => setMsg({ i, t: 'Copied' }), () => setMsg({ i, t: 'Select the text to copy' }));
  return (
    <section className="stack">
      <h2 className="h2">Prompts</h2>
      <p className="muted">Replace the parts in [square brackets] with your own details.</p>
      {prompts.map((p, i) => (
        <div key={i} className="stack">
          {p.group && p.group !== prompts[i - 1]?.group && <h3 className="font-semibold">{p.group}</h3>}
          <div className="card white stack">
            <b>{p.title}</b>
            <pre className="whitespace-pre-wrap font-sans">{p.text}</pre>
            <button className="pill soft" onClick={() => copy(p.text, i)}>{msg?.i === i ? msg.t : 'Copy prompt'}</button>
          </div>
        </div>
      ))}
    </section>
  );
}
