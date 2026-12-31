'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import type { QuizResult, StudentNode } from '../../lib/types';
import { Task } from '../../lib/Task';
import { api } from '../../lib/api';
import { useData } from '../../lib/useData';
import { celebrateGoal, play } from '../../lib/sound';

const button = 'btn';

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
    : send(async () => { await api(`/learn/nodes/${node.id}/cards`, {}); void celebrateGoal(); setStep('quiz'); });

  return (
    <div className="stack">
      <Link href={`/roadmap?topic=${node.topicId}`} className="pill">Close</Link>
      <h1 className="title">{node.title}</h1>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {step === 'cards' && (node.cards.length ? (
        <>
          <div className="bar"><i style={{ width: `${(100 * (card + 1)) / node.cards.length}%` }} /></div>
          <div className="card lilac stack">
            <h2 className="h2">{node.cards[card].title}</h2>
            <p className="whitespace-pre-wrap">{node.cards[card].text}</p>
          </div>
          <button className={button} disabled={busy} onClick={nextCard}>{card < node.cards.length - 1 ? 'Next card' : 'Start quiz'}</button>
        </>
      ) : <p>No cards yet.</p>)}
      {step === 'quiz' && (
        <>
          {node.quiz.map((q, i) => (
            <fieldset key={i} className="stack">
              <p className="card lilac h2">{q.question}</p>
              {q.type === 'choice' ? q.options.map((o) => (
                <label key={o} className="row"><input className="sr-only" type="radio" name={`q${i}`} checked={answers[i] === o} onChange={() => set(i, o)} /> {o}</label>
              )) : (answers[i] as string[]).map((o, k) => (
                <div key={o} className="row">
                  <span className="flex-1">{k + 1}. {o}</span>
                  <button className="underline disabled:opacity-30" disabled={!k} onClick={() => up(i, k)}>Move up</button>
                </div>
              ))}
              {result && <p className={`card ${result.correct[i] ? 'mint' : 'rose'}`}>{result.correct[i] ? 'Correct' : 'Not correct'}</p>}
            </fieldset>
          ))}
          {result && <p role="status" className="card white">{result.score}%. {result.passed ? 'Passed.' : 'You need 70%. Try again.'}</p>}
          {result?.passed
            ? <button className={button} onClick={() => setStep('task')}>Continue</button>
            : <button className={button} disabled={busy || answers.some((a) => !a)} onClick={() => send(async () => {
                const r = await api<QuizResult>(`/learn/nodes/${node.id}/quiz`, { answers });
                setResult(r);
                play(r.passed ? 'correct' : 'wrong');
                if (r.passed) void celebrateGoal();
              })}>Check answers</button>}
        </>
      )}
      {step === 'task' && <Task nodeId={node.id} task={node.task} />}
    </div>
  );
}

function Load() {
  const id = useSearchParams().get('id');
  const { data, status } = useData<StudentNode>(`/learn/nodes/${id}`);
  return status || !data ? status : <Lesson key={data.id} node={data} />;
}

export default function Page() {
  return <Suspense fallback={<p>Loading…</p>}><Load /></Suspense>;
}
