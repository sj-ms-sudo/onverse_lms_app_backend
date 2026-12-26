'use client';
import { Dock } from '../../lib/Dock';
import { VideoList } from '../../lib/Media';
import { useData } from '../../lib/useData';
import type { Video } from '../../lib/types';

export default function Page() {
  const { data, status } = useData<Video[]>('/me/videos');
  return (
    <div className="stack">
      <h1 className="title">All videos</h1>
      {status}
      {data && (data.length ? <VideoList videos={data} /> : <p>No videos for your courses yet.</p>)}
      <Dock active="Courses" />
    </div>
  );
}
