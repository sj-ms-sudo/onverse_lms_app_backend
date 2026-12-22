'use client';
import { useState } from 'react';
import type { Dashboard } from '@app/shared';
import { api } from './api';
import { useData } from './useData';

function Stats({ reload }: { reload: () => void }) {
  const { data, status } = useData<Dashboard>('/student/dashboard');
  const [error, setError] = useState('');
  if (status || !data) return status;
  const setGoal = (goal: number) => api('/student/goal', { goal }, 'PUT').then(reload, (e: Error) => setError(e.message));
  return (
    <div className="rounded border p-3">
      <p>Streak: {data.streak} {data.streak === 1 ? 'day' : 'days'}</p>
      <p>Today: {data.todayXp} of {data.todayGoalXp} XP ({data.xpTotal} total)</p>
      <label>Daily goal{' '}
        <select value={data.dailyGoalXp} onChange={(e) => setGoal(Number(e.target.value))} className="border p-1">
          {[20, 40, 60].map((g) => <option key={g} value={g}>{g} XP</option>)}
        </select>
      </label>
      {data.dailyGoalXp !== data.todayGoalXp && <p>The new goal starts tomorrow.</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </div>
  );
}

export function StatsPanel() {
  const [version, setVersion] = useState(0);
  return <Stats key={version} reload={() => setVersion((v) => v + 1)} />;
}
