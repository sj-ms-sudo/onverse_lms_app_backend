'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

const box = 'w-full rounded border p-2';
const btn = 'rounded border px-2 py-1';
const blank = () => ({ moduleTitle: '', title: '', prerequisiteIds: [], cards: [{ title: '', text: '' }], quiz: [{ type: 'choice', question: '', options: [], answer: 0 }], task: { type: 'text', instructions: '', rubric: [], passScore: 70 } });
const lines = (s: string) => s.split('\n');
const clean = (a: string[]) => a.map((s) => s.trim()).filter(Boolean);

function Field({ label, value, set, area }: { label: string; value: string; set: (v: string) => void; area?: boolean }) {
  const Tag = area ? 'textarea' : 'input';
  return <label className="block">{label}<Tag className={box} value={value} onChange={(e) => set(e.target.value)} /></label>;
}

export function Editor() {
  const [topics, setTopics] = useState<any[]>();
  const [nodes, setNodes] = useState<any[]>();
  const [topic, setTopic] = useState<any>();
  const [node, setNode] = useState<any>();
  const [error, setError] = useState('');

  async function run(action: () => Promise<unknown>) {
    setError('');
    try { await action(); } catch (e) { setError((e as Error).message); }
  }
  const loadTopics = async () => setTopics(await api('/admin/topics'));
  const loadNodes = async (t: any) => setNodes(await api(`/admin/nodes?topicId=${t._id}`));
  useEffect(() => { void run(loadTopics); }, []);
  const open = (t: any) => { setTopic(t); setNode(undefined); setNodes(undefined); void run(() => loadNodes(t)); };

  const reload = () => (topic ? loadNodes(topic) : loadTopics());
  const remove = (kind: string, x: any) => confirm(`Delete ${x.title}?`) && run(async () => { await api(`/admin/${kind}/${x._id}`, undefined, 'DELETE'); await reload(); });
  const move = (kind: string, list: any[], i: number) => run(async () => {
    const ids = list.map((x) => x._id);
    [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
    await api('/admin/order', { kind, ids }, 'PUT');
    await reload();
  });
  const save = (kind: string, x: any) => api(`/admin/${kind}${x._id ? `/${x._id}` : ''}`, x, x._id ? 'PUT' : 'POST');

  const list = (kind: string, items: any[] | undefined, edit: (x: any) => void) =>
    !items ? <p>{error ? '' : 'Loading…'}</p> : !items.length ? <p>Nothing here yet.</p> :
    items.map((x, i) => (
      <div key={x._id} className="flex gap-2 py-1">
        <button className="flex-1 text-left underline" onClick={() => edit(x)}>{x.title}</button>
        <button className={btn} disabled={!i} onClick={() => move(kind, items, i)}>Up</button>
        <button className={btn} onClick={() => remove(kind, x)}>Delete</button>
      </div>
    ));

  const change = (patch: object) => setNode({ ...node, ...patch });
  const item = (key: 'cards' | 'quiz', i: number, patch: object) => change({ [key]: node[key].map((x: any, j: number) => (j === i ? { ...x, ...patch } : x)) });
  const drop = (key: 'cards' | 'quiz', i: number) => <button className={btn} onClick={() => change({ [key]: node[key].filter((_: any, j: number) => j !== i) })}>Remove</button>;
  const task = (patch: object) => change({ task: { ...node.task, ...patch } });

  const submitNode = () => run(async () => {
    await save('nodes', { ...node, topicId: topic._id, quiz: node.quiz.map((q: any) => ({ ...q, options: clean(q.options) })), task: { ...node.task, rubric: clean(node.task.rubric) } });
    setNode(undefined);
    await loadNodes(topic);
  });

  return (
    <div className="flex flex-col gap-3">
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {node ? (
        <>
          <Field label="Module" value={node.moduleTitle} set={(moduleTitle) => change({ moduleTitle })} />
          <Field label="Step title" value={node.title} set={(title) => change({ title })} />
          <h2 className="font-bold">Prerequisites</h2>
          {nodes?.filter((n) => n._id !== node._id).map((n) => (
            <label key={n._id}><input type="checkbox" checked={node.prerequisiteIds.includes(n._id)} onChange={(e) => change({ prerequisiteIds: e.target.checked ? [...node.prerequisiteIds, n._id] : node.prerequisiteIds.filter((p: string) => p !== n._id) })} /> {n.title}</label>
          ))}
          <h2 className="font-bold">Cards</h2>
          {node.cards.map((c: any, i: number) => (
            <fieldset key={i} className="border p-2">
              <Field label="Title" value={c.title} set={(title) => item('cards', i, { title })} />
              <Field label="Text" area value={c.text} set={(text) => item('cards', i, { text })} />
              {drop('cards', i)}
            </fieldset>
          ))}
          <button className={btn} onClick={() => change({ cards: [...node.cards, blank().cards[0]] })}>Add card</button>
          <h2 className="font-bold">Quiz</h2>
          {node.quiz.map((q: any, i: number) => (
            <fieldset key={i} className="border p-2">
              <select className={box} value={q.type} onChange={(e) => item('quiz', i, { type: e.target.value })}>
                <option value="choice">Multiple choice</option><option value="order">Put in order</option>
              </select>
              <Field label="Question" value={q.question} set={(question) => item('quiz', i, { question })} />
              <Field label={q.type === 'order' ? 'Items in the correct order, one per line' : 'Options, one per line'} area value={q.options.join('\n')} set={(v) => item('quiz', i, { options: lines(v) })} />
              {q.type === 'choice' && <Field label="Correct option number" value={String(q.answer + 1)} set={(v) => item('quiz', i, { answer: (Number(v) || 1) - 1 })} />}
              {drop('quiz', i)}
            </fieldset>
          ))}
          <button className={btn} onClick={() => change({ quiz: [...node.quiz, blank().quiz[0]] })}>Add question</button>
          <h2 className="font-bold">Task</h2>
          <select className={box} value={node.task.type} onChange={(e) => task({ type: e.target.value })}><option value="text">Text</option><option value="screenshot">Screenshot</option></select>
          <Field label="Instructions" area value={node.task.instructions} set={(instructions) => task({ instructions })} />
          <Field label="Rubric, one item per line" area value={node.task.rubric.join('\n')} set={(v) => task({ rubric: lines(v) })} />
          <Field label="Pass score (0 to 100)" value={String(node.task.passScore)} set={(v) => task({ passScore: Number(v) || 0 })} />
          <button className={btn} onClick={submitNode}>Save step</button>
          <button className={btn} onClick={() => setNode(undefined)}>Cancel</button>
        </>
      ) : topic ? (
        <>
          <button className="self-start underline" onClick={() => { setTopic(undefined); void run(loadTopics); }}>All roadmaps</button>
          <Field label="Roadmap title" value={topic.title} set={(title) => setTopic({ ...topic, title })} />
          <Field label="Description" area value={topic.description} set={(description) => setTopic({ ...topic, description })} />
          <label><input type="checkbox" checked={topic.published} onChange={(e) => setTopic({ ...topic, published: e.target.checked })} /> Published</label>
          <button className={btn} onClick={() => run(() => save('topics', topic))}>Save roadmap</button>
          <h2 className="font-bold">Steps</h2>
          {list('nodes', nodes, setNode)}
          <button className={btn} onClick={() => setNode(blank())}>New step</button>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold">Roadmaps</h1>
          {list('topics', topics, open)}
          <button className={btn} onClick={() => run(async () => { await save('topics', { title: 'New roadmap' }); await loadTopics(); })}>New roadmap</button>
        </>
      )}
    </div>
  );
}
