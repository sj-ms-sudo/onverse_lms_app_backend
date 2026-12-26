'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from './api';
import type { Profile } from './types';

const icons = {
  Home: 'M4 11l8-7 8 7v9H4z',
  Roadmap: 'M6 20a2 2 0 100-4 2 2 0 000 4zM18 8a2 2 0 100-4 2 2 0 000 4zM8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6',
  Courses: 'M4 6h16v12H4zM10 9l5 3-5 3z',
  Tasks: 'M6 4h12v16H6zM9 9h6M9 13h6',
  Profile: 'M12 4a4 4 0 110 8 4 4 0 010-8zM5 20c1-6 13-6 14 0',
};
const hrefs = { Home: '/', Roadmap: '/roadmap', Courses: '/courses', Tasks: '/tasks', Profile: '/profile' };

/** Tasks only exist for offline students. */
export function Dock({ active }: { active: keyof typeof icons }) {
  const [offline, setOffline] = useState(active === 'Tasks');
  useEffect(() => { api<Profile>('/me/profile').then((p) => setOffline(p.mode === 'OFFLINE')).catch(() => {}); }, []);
  return (
    <nav className="dock">
      {(Object.keys(icons) as (keyof typeof icons)[]).filter((k) => k !== 'Tasks' || offline).map((k) => (
        <Link key={k} href={hrefs[k]} aria-label={k} aria-current={k === active ? 'page' : undefined}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={icons[k]} /></svg><span>{k}</span>
        </Link>
      ))}
    </nav>
  );
}
