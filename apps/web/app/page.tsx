'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken } from '../lib/token';
import { useData } from '../lib/useData';
import { Dock } from '../lib/Dock';
import { Topics } from '../lib/Topics';
import { StatsPanel } from '../lib/Stats';
import { Courses } from '../lib/Courses';
import { VideoList } from '../lib/Media';
import { Mascot } from '../lib/Mascot';
import type { Profile, Video } from '../lib/types';

function Home() {
  const { data: me, status } = useData<Profile>('/me/profile');
  const { data: videos } = useData<Video[]>('/me/videos');
  return (
    <div className="stack">
      {status}
      {me && (
        <>
          <header className="hello"><div><h1 className="title">Hi, {me.name}</h1><p>Pick up where you left off.</p></div><Mascot v="a" /></header>
          {me.courses.length ? (
            <>
              <Topics />
              <StatsPanel />
              <h2 className="h2">Your courses</h2>
              <Courses courses={me.courses} />
              {!!videos?.length && <><h2 className="h2">Latest videos</h2><VideoList videos={videos.slice(0, 4)} /></>}
            </>
          ) : <p className="card white">Your courses appear here once Onverse adds them.</p>}
        </>
      )}
      <Dock active="Home" />
    </div>
  );
}

export default function Page() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => { getToken().then((t) => (t ? setReady(true) : router.replace('/login'))); }, [router]);
  return ready ? <Home /> : <p>Loading…</p>;
}
