'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import type { QuizResult, StudentNode } from '@app/shared';
import { Task } from '../../lib/Task';
import { api } from '../../lib/api';
import { useData } from '../../lib/useData';

const button = 'rounded bg-blue-700 p-3 text-white disabled:opacity-50';

function Lesson({ node }: { node: StudentNode }) {
  const [step, setStep] = useState(node.steps.includes('quiz') ? 'task' : node.steps.includes('cards') ? 'quiz' : 'cards');
  const [card, setCard] = useState(0);
  const [answers, setAnswers] = useState<(string | string[])[]>(() => node.quiz.map((q) => (q.type === 'order' ? q.options : '')));
  const [result, setResult] = useState<QuizResult>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const set = (i: number, value: string | string[]) => { setResult(undefined); setAnswers(answers.map((a, j) => (j === i ? value : a))); };
  const up = (i: number, k: number) => {
    const next = [...(answers[i] as string[])];
    [next[k - 1], next[k]] = [next[k], next[k - 1]];
    set(i, next);
  };
  const nextCard = () => card < node.cards.length - 1
    ? setCard(card + 1)
    : send(async () => { await api(`/student/nodes/${node.id}/cards`, {}); setStep('quiz'); });

  return (
    <div className="flex flex-col gap-3">
      <Link href={`/roadmap?topic=${node.topicId}`} className="underline">Roadmap</Link>
      <h1 className="text-2xl font-bold">{node.title}</h1>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {step === 'cards' && (node.cards.length ? (
        <>
          <h2 className="font-bold">{node.cards[card].title}</h2>
          <p className="whitespace-pre-wrap">{node.cards[card].text}</p>
          <button className={button} disabled={busy} onClick={nextCard}>{card < node.cards.length - 1 ? 'Next card' : 'Start quiz'}</button>
        </>
      ) : <p>No cards yet.</p>)}
      {step === 'quiz' && (
        <>
          {node.quiz.map((q, i) => (
            <fieldset key={i} className="rounded border p-3">
              <p className="font-bold">{q.question}</p>
              {q.type === 'choice' ? q.options.map((o) => (
                <label key={o} className="block py-1"><input type="radio" name={`q${i}`} checked={answers[i] === o} onChange={() => set(i, o)} /> {o}</label>
              )) : (answers[i] as string[]).map((o, k) => (
                <div key={o} className="flex gap-2 py-1">
                  <span className="flex-1">{k + 1}. {o}</span>
                  <button className="underline disabled:opacity-30" disabled={!k} onClick={() => up(i, k)}>Move up</button>
                </div>
              ))}
              {result && <p>{result.correct[i] ? 'Correct' : 'Not correct'}</p>}
            </fieldset>
          ))}
          {result && <p role="status">{result.score}%. {result.passed ? 'Passed.' : 'You need 70%. Try again.'}</p>}
          {result?.passed
            ? <button className={button} onClick={() => setStep('task')}>Continue</button>
            : <button className={button} disabled={busy || answers.some((a) => !a)} onClick={() => send(async () => setResult(await api<QuizResult>(`/student/nodes/${node.id}/quiz`, { answers })))}>Check answers</button>}
        </>
      )}
      {step === 'task' && <Task nodeId={node.id} task={node.task} />}
    </div>
  );
}

function Load() {
  const id = useSearchParams().get('id');
  const { data, status } = useData<StudentNode>(`/student/nodes/${id}`);
  return status || !data ? status : <Lesson key={data.id} node={data} />;
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Load /></Suspense>;
}
