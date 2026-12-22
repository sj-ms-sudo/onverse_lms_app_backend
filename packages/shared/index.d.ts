export type Role = 'student' | 'admin';
export interface Me { id: string; email: string; role: Role; paid: boolean }
export interface AuthResponse { token: string }
export type NodeStatus = 'locked' | 'open' | 'done';
export interface TopicSummary { id: string; title: string; description: string; done: number; total: number }
export interface RoadmapNode { id: string; moduleTitle: string; title: string; status: NodeStatus }
export interface StudentQuestion { type: 'choice' | 'order'; question: string; options: string[] }
export interface StudentNode { id: string; topicId: string; title: string; cards: { title: string; text: string }[]; quiz: StudentQuestion[]; steps: string[]; task: { type: 'text' | 'screenshot'; instructions: string } }
export interface QuizResult { passed: boolean; score: number; correct: boolean[] }
export interface Dashboard { streak: number; todayXp: number; todayGoalXp: number; dailyGoalXp: number; xpTotal: number }
export interface SubmissionResult { status: 'pending' | 'passed' | 'failed' | 'error'; score?: number; feedback?: string }
