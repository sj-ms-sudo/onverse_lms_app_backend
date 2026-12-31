'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { celebrateGoal, play } from './sound';
import type { StudentNode, SubmissionResult } from './types';
import { api } from './api';

export function Task({ nodeId, task }: { nodeId: string; task: StudentNode['task'] }) {
  const [result, setResult] = useState<SubmissionResult | { status: null }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const path = `/learn/nodes/${nodeId}`;
  const load = useCallback(() => {
    api<SubmissionResult>(`${path}/submission`).then((r) => { setResult(r); setError(''); }, (e: Error) => setError(e.message));
  }, [path]);
  useEffect(load, [load]);
  // Only a result that arrives while the student waits makes a sound, not reopening an old one.
  const was = useRef<string | null>(null);
  useEffect(() => {
    if (was.current === 'pending' && result?.status === 'passed') { play('finish'); void celebrateGoal(); }
    if (was.current === 'pending' && result?.status === 'failed') play('wrong');
    was.current = result?.status ?? null;
  }, [result]);
  useEffect(() => {
    if (result?.status !== 'pending') return;
    const timer = setTimeout(load, 2000);
    return () => clearTimeout(timer);
  }, [result, load]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await api(`${path}/submissions`, task.type === 'screenshot' ? form : { text: form.get('text') });
      setResult({ status: 'pending' });
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  return (
    <div className="stack">
      <p className="card lilac whitespace-pre-wrap">{task.instructions}</p>
      {error && <p role="alert" className="text-red-600">{error} <button onClick={load} className="underline">Retry</button></p>}
      {!result && !error && <p>Loading…</p>}
      {result?.status === 'pending' && <p role="status">Grading…</p>}
      {result?.status === 'error' && <p role="alert">Grading failed. Please submit again.</p>}
      {(result?.status === 'passed' || result?.status === 'failed') && (
        <div role="status" className="stack">
          <h2 className="title">{result.status === 'passed' ? 'Passed' : 'Almost there'}</h2>
          <div className={`card ${result.status === 'passed' ? 'mint' : 'rose'}`}>
            <p className="muted">Your score</p>
            <p className="text-8xl leading-none">{result.score}<span className="text-3xl">/100</span></p>
          </div>
          <p className="card white">{result.feedback}</p>
        </div>
      )}
      {result && result.status !== 'pending' && result.status !== 'passed' && (
        <form onSubmit={submit} className="stack">
          {task.type === 'screenshot' ? (
            <>
              <p>Hide personal and card details before uploading.</p>
              <input name="image" type="file" required accept="image/png,image/jpeg,image/webp" className="input" />
            </>
          ) : <textarea name="text" required maxLength={5000} rows={6} className="input" />}
          <button disabled={busy} className="btn">{busy ? 'Sending…' : 'Submit'}</button>
        </form>
      )}
    </div>
  );
}
