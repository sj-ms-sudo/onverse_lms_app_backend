'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export function Videos() {
  const [videos, setVideos] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [msg, setMsg] = useState('Loading videos…');
  const load = () => Promise.all([api<any[]>('/admin/videos'), api<any[]>('/admin/topics')])
    .then(([v, t]) => { setVideos(v); setTopics(t); setMsg(v.length ? '' : 'No ready videos yet. Upload one in the CRM.'); })
    .catch((e) => setMsg(e.message));
  useEffect(() => { void load(); }, []);

  async function toggle(video: any, topicId: string, on: boolean) {
    const topicIds = on ? [...video.topicIds, topicId] : video.topicIds.filter((t: string) => t !== topicId);
    setMsg('Saving…');
    try {
      await api(`/admin/videos/${video._id}`, { topicIds }, 'PUT');
      setVideos((all) => all.map((v) => (v._id === video._id ? { ...v, topicIds } : v)));
      setMsg('Saved');
    } catch (e) { setMsg((e as Error).message); }
  }

  return (
    <section className="mt-8 flex flex-col gap-3">
      <h2 className="text-xl font-bold">Videos</h2>
      <button className="self-start underline" onClick={() => void load()}>Refresh list</button>
      <p role="status">{msg}</p>
      {videos.map((v) => (
        <fieldset key={v._id} disabled={msg === 'Saving…'} className="rounded border p-3">
          <legend className="font-semibold">{v.title}</legend>
          {topics.map((t) => (
            <label key={t._id} className="mr-4 inline-block">
              <input type="checkbox" checked={v.topicIds.includes(t._id)} onChange={(e) => void toggle(v, t._id, e.target.checked)} /> {t.title}
            </label>
          ))}
        </fieldset>
      ))}
    </section>
  );
}
