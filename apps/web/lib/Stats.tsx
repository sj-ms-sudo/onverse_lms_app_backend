'use client';
import { useState } from 'react';
import type { Dashboard } from './types';
import { api } from './api';
import { useData } from './useData';

function Stats({ reload }: { reload: () => void }) {
  const { data, status } = useData<Dashboard>('/learn/dashboard');
  const [error, setError] = useState('');
  if (status || !data) return status;
  const setGoal = (goal: number) => api('/learn/goal', { goal }, 'PUT').then(reload, (e: Error) => setError(e.message));
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + i));
  return (
    <>
    <h1 className="title">{data.streak ? <>Keep your {data.streak}-day streak</> : 'Start your streak today'}</h1>
    <ol className="grid grid-cols-7 gap-1">
      {week.map((d) => (
        <li key={d.getDay()} aria-current={d.getDate() === now.getDate() ? 'date' : undefined} className="rounded-full bg-white py-3 text-center text-sm aria-[current]:bg-[#3D6BFF] aria-[current]:text-white">
          {d.toLocaleDateString('en', { weekday: 'short' })}<br />{d.getDate()}
        </li>
      ))}
    </ol>
    <div className="card rose stack">
      <p className="muted">Today’s goal ({data.xpTotal} XP total)</p>
      <p><span className="text-7xl leading-none">{data.todayXp}</span> of {data.todayGoalXp} XP</p>
      <div className="bar"><i style={{ width: `${Math.min(100, (100 * data.todayXp) / data.todayGoalXp)}%` }} /></div>
      <label>Daily goal{' '}
        <select value={data.dailyGoalXp} onChange={(e) => setGoal(Number(e.target.value))} className="input">
          {[20, 40, 60].map((g) => <option key={g} value={g}>{g} XP</option>)}
        </select>
      </label>
      {data.dailyGoalXp !== data.todayGoalXp && <p>The new goal starts tomorrow.</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </div>
    </>
  );
}

export function StatsPanel() {
  const [version, setVersion] = useState(0);
  return <Stats key={version} reload={() => setVersion((v) => v + 1)} />;
}
