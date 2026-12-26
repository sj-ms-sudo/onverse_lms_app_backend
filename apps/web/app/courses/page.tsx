'use client';
import Link from 'next/link';
import { Courses } from '../../lib/Courses';
import { Dock } from '../../lib/Dock';
import { useData } from '../../lib/useData';
import type { Profile } from '../../lib/types';

export default function Page() {
  const { data, status } = useData<Profile>('/me/profile');
  return (
    <div className="stack">
      <h1 className="title">Your courses</h1>
      {status}
      {data && (data.courses.length ? <Courses courses={data.courses} /> : <p>Your courses appear here once Onverse adds them.</p>)}
      <Link href="/videos" className="pill">All videos</Link>
      <Dock active="Courses" />
    </div>
  );
}
