'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Dock } from '../../lib/Dock';
import { Prompts, VideoList } from '../../lib/Media';
import { useData } from '../../lib/useData';
import type { Profile, Video } from '../../lib/types';

function CoursePage() {
  const id = useSearchParams().get('id') ?? '';
  const profile = useData<Profile>('/me/profile');
  const videos = useData<Video[]>(`/me/videos?course=${encodeURIComponent(id)}`);
  const course = profile.data?.courses.find((c) => c._id === id);
  return (
    <div className="stack">
      <Link href="/courses" className="pill">All courses</Link>
      <header className="card cobalt stack"><h1 className="title">{course?.title ?? 'Course'}</h1>{course?.description && <p>{course.description}</p>}</header>
      {course?.highlights?.map((h) => <div key={h.title} className="card white"><b>{h.title}</b>{h.text && <p className="muted">{h.text}</p>}</div>)}
      <h2 className="h2">Videos</h2>
      {videos.status}
      {videos.data && (videos.data.length ? <VideoList videos={videos.data} /> : <p>No videos in this course yet.</p>)}
      <Prompts prompts={course?.sheet?.flatMap((s) => s.prompts.map((p) => ({ ...p, group: s.heading }))) ?? []} />
      <Dock active="Courses" />
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><CoursePage /></Suspense>;
}
