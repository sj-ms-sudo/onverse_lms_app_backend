export interface Profile { name: string; email?: string; details?: Record<string, string | undefined>; mode: 'ONLINE' | 'OFFLINE'; courses: Course[] }
export interface Course { _id: string; title: string; description?: string; highlights?: { title: string; text?: string }[]; sheet?: { heading: string; prompts: { title: string; text: string }[] }[] }
export interface Video { _id: string; title: string; description?: string; durationSeconds?: number; thumbnailUrl?: string; prompts?: { title: string; text: string }[] }
export interface Dashboard { streak: number; todayXp: number; todayGoalXp: number; dailyGoalXp: number; xpTotal: number }
export interface TopicSummary { id: string; title: string; description: string; total: number; done: number }
export interface RoadmapNode { id: string; moduleTitle: string; title: string; status: 'done' | 'open' | 'locked' }
export interface StudentNode {
  id: string; topicId: string; title: string;
  cards: { title: string; text: string }[];
  quiz: { type: 'choice' | 'order'; question: string; options: string[] }[];
  task: { type: 'text' | 'screenshot'; instructions: string };
  steps: string[];
}
export interface QuizResult { passed: boolean; score: number; correct: boolean[] }
export interface SubmissionResult { status: 'pending' | 'passed' | 'failed' | 'error'; score?: number; feedback?: string }
export interface OfflineTask {
  _id: string; title: string; instructions: string; passScore: number; dueDate: string | null;
  submission: null | {
    text?: string; fileName?: string; hasFile: boolean; attempt: number; submittedAt: string;
    ai: { status: 'pending' | 'done' | 'error'; score?: number; feedback?: string };
    review: null | { decision: 'APPROVED' | 'REDO'; score: number; feedback?: string };
  };
}
export interface Fees {
  totalFee: number; paid: number; balance: number; status: string;
  payments: { _id: string; type: string; amount: number; paidOn?: string; installmentNo?: number }[];
}
