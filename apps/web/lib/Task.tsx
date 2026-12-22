'use client';
import { useCallback, useEffect, useState } from 'react';
import type { StudentNode, SubmissionResult } from '@app/shared';
import { api } from './api';

export function Task({ nodeId, task }: { nodeId: string; task: StudentNode['task'] }) {
  const [result, setResult] = useState<SubmissionResult | { status: null }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const path = `/student/nodes/${nodeId}`;
  const load = useCallback(() => {
    api<SubmissionResult>(`${path}/submission`).then((r) => { setResult(r); setError(''); }, (e: Error) => setError(e.message));
  }, [path]);
  useEffect(load, [load]);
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
    <div className="flex flex-col gap-3">
      <p className="whitespace-pre-wrap">{task.instructions}</p>
      {error && <p role="alert" className="text-red-600">{error} <button onClick={load} className="underline">Retry</button></p>}
      {!result && !error && <p>Loading…</p>}
      {result?.status === 'pending' && <p role="status">Grading…</p>}
      {result?.status === 'error' && <p role="alert">Grading failed. Please submit again.</p>}
      {(result?.status === 'passed' || result?.status === 'failed') && (
        <p role="status">{result.status === 'passed' ? 'Passed' : 'Not passed yet'} ({result.score}/100). {result.feedback}</p>
      )}
      {result && result.status !== 'pending' && result.status !== 'passed' && (
        <form onSubmit={submit} className="flex flex-col gap-2">
          {task.type === 'screenshot' ? (
            <>
              <p>Hide personal and card details before uploading.</p>
              <input name="image" type="file" required accept="image/png,image/jpeg,image/webp" />
            </>
          ) : <textarea name="text" required maxLength={5000} rows={6} className="rounded border p-2" />}
          <button disabled={busy} className="rounded bg-blue-700 p-3 text-white disabled:opacity-50">{busy ? 'Sending…' : 'Submit'}</button>
        </form>
      )}
    </div>
  );
}
