'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { play } from '../../lib/sound';
import { api, fileUrl } from '../../lib/api';
import { taskState } from '../../lib/taskState';
import type { OfflineTask } from '../../lib/types';

function Task() {
  const id = useSearchParams().get('id');
  const [task, setTask] = useState<OfflineTask>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState('');

  const load = useCallback(() => {
    api<OfflineTask>(`/me/tasks/${id}`).then((t) => { setTask(t); setError(''); }, (e: Error) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);
  const pending = task?.submission?.ai.status === 'pending';
  const waited = useRef(false);
  useEffect(() => {
    if (waited.current && !pending && task?.submission?.ai.status === 'done') play((task.submission.ai.score ?? 0) >= task.passScore ? 'pass' : 'wrong');
    waited.current = pending;
  }, [pending, task]);
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [pending, load]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    const file = form.get('file') as File;
    if (!file.size) form.delete('file');
    else if (file.size > 10 * 1024 * 1024) return setError('The file is over 10 MB.');
    setBusy(true);
    setError('');
    try {
      await api(`/me/tasks/${id}/submission`, form);
      el.reset();
      setUrl('');
      load();
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  const s = task?.submission;
  return (
    <div className="stack">
      <Link href="/tasks" className="pill">All tasks</Link>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!task ? !error && <p>Loading…</p> : (
        <>
          <h1 className="title">{task.title}</h1>
          <p className="card lilac whitespace-pre-wrap">{task.instructions}</p>
          <p role="status"><b>{taskState(task)}</b></p>
          {s?.review && (
            <div className={`card ${s.review.decision === 'APPROVED' ? 'mint' : 'rose'}`}>
              <p className="muted">Your tutor, {s.review.score}/100</p>
              <p>{s.review.feedback || 'No written feedback.'}</p>
            </div>
          )}
          {s?.ai.status === 'done' && (
            <div className="card white">
              <p className="muted">AI feedback, {s.ai.score}/100</p>
              <p>{s.ai.feedback}</p>
            </div>
          )}
          {s?.hasFile && (url
            ? <a href={url} download={s.fileName} target="_blank" rel="noreferrer" className="pill">Open {s.fileName || 'my file'}</a>
            : <button className="pill" onClick={() => fileUrl(`/me/tasks/${id}/file`).then(setUrl, (e: Error) => setError(e.message))}>Load my upload</button>)}
          {s?.review?.decision !== 'APPROVED' && !pending && (
            <form onSubmit={submit} className="stack">
              <h2 className="h2">{s ? 'Upload again' : 'Your work'}</h2>
              <textarea name="text" maxLength={5000} rows={5} className="input" placeholder="Write your answer" aria-label="Your answer" />
              <p className="muted">Photo or PDF, up to 10 MB. Hide personal and card details first.</p>
              <input name="file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="input" aria-label="Attach a file" />
              <button disabled={busy} className="btn">{busy ? 'Sending…' : 'Submit'}</button>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Task /></Suspense>;
}
