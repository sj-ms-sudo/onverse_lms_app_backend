import Link from 'next/link';
import type { Course } from './types';

export function Courses({ courses }: { courses: Course[] }) {
  return (
    <div className="grid-c">
      {courses.map((c, i) => (
        <Link key={c._id} href={`/course?id=${c._id}`} className={`card course ${i % 2 ? 'coral' : 'cobalt'}`}>
          <b className="h2">{c.title}</b>
          {c.description && <span>{c.description}</span>}
          <span className="pill">Watch videos</span>
        </Link>
      ))}
    </div>
  );
}
