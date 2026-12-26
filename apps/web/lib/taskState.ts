import type { OfflineTask } from './types';

export function taskState(t: OfflineTask) {
  const s = t.submission;
  if (!s) return 'To do';
  if (s.review) return s.review.decision === 'APPROVED' ? `Approved, ${s.review.score}/100` : 'Redo asked';
  if (s.ai.status === 'pending') return 'Grading';
  if (s.ai.status === 'done') return `AI score ${s.ai.score}/100, tutor to check`;
  return 'Sent to your tutor';
}
