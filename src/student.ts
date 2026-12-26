import { BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, NotFoundException, Param, Post, Put, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { NodeStatus, QuizResult, RoadmapNode, StudentNode, TopicSummary } from '@app/shared';
import { Model, Schema, Types, isValidObjectId } from 'mongoose';
import { FileInterceptor } from '@nestjs/platform-express';
import { GradingService } from './grading';
import { AuthGuard, AuthRequest, PaidGuard } from './guards';
import { localDate, visibleStreak } from './streak';
import { XpService } from './xp';

export const ProgressSchema = new Schema(
  {
    userId: { type: Types.ObjectId, required: true },
    nodeId: { type: Types.ObjectId, required: true },
    awardedSteps: [String],
    status: { type: String, enum: ['started', 'done'], default: 'started' },
  },
  { collection: 'progress' },
);
ProgressSchema.index({ userId: 1, nodeId: 1 }, { unique: true });

function shuffle(items: string[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  // An order question must never arrive already solved.
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}

@Controller(['student', 'learn'])
@UseGuards(AuthGuard, PaidGuard)
export class StudentController {
  constructor(
    @InjectModel('Topic') private topics: Model<any>,
    @InjectModel('Node') private nodes: Model<any>,
    @InjectModel('Progress') private progress: Model<any>,
    @InjectModel('DailyActivity') private activity: Model<any>,
    private xp: XpService,
    private grading: GradingService,
  ) {}

  private async done(userId: string) {
    const rows = await this.progress.find({ userId, status: 'done' });
    return new Set<string>(rows.map((r) => String(r.nodeId)));
  }

  private status(node: any, done: Set<string>): NodeStatus {
    if (done.has(node.id)) return 'done';
    return node.prerequisiteIds.every((p: unknown) => done.has(String(p))) ? 'open' : 'locked';
  }

  @Get('dashboard') async dashboard(@Req() { user }: AuthRequest) {
    const today = localDate(new Date(), user.timezone);
    const day = await this.activity.findOne({ userId: user.id, date: today });
    return {
      streak: visibleStreak(user.streak, today), todayXp: day?.xpEarned ?? 0, todayGoalXp: day?.goalXp ?? user.dailyGoalXp,
      dailyGoalXp: user.dailyGoalXp, xpTotal: user.xpTotal,
    };
  }

  @Put('goal') async goal(@Req() { user }: AuthRequest, @Body() body: { goal?: unknown }) {
    if (![20, 40, 60].includes(body?.goal as number)) throw new BadRequestException('Goal must be 20, 40 or 60');
    user.dailyGoalXp = body.goal as number;
    await user.save();
    return { ok: true };
  }

  @Get('topics') async list(@Req() { user }: AuthRequest): Promise<TopicSummary[]> {
    const done = await this.done(user.id);
    const topics = await this.topics.find({ published: true }).sort('order');
    return Promise.all(topics.map(async (t) => {
      const nodes = await this.nodes.find({ topicId: t._id }, '_id');
      return { id: t.id, title: t.title, description: t.description, total: nodes.length, done: nodes.filter((n) => done.has(n.id)).length };
    }));
  }

  @Get('topics/:id') async roadmap(@Req() { user }: AuthRequest, @Param('id') topicId: string): Promise<RoadmapNode[]> {
    if (!isValidObjectId(topicId) || !(await this.topics.exists({ _id: topicId, published: true }))) throw new NotFoundException('Topic not found');
    const done = await this.done(user.id);
    const nodes = await this.nodes.find({ topicId }).sort('order');
    return nodes.map((n) => ({ id: n.id, moduleTitle: n.moduleTitle, title: n.title, status: this.status(n, done) }));
  }

  // Every node route goes through this, so unpublished and locked nodes are refused.
  private async open(userId: string, nodeId: string) {
    const node = isValidObjectId(nodeId) ? await this.nodes.findById(nodeId) : null;
    if (!node || !(await this.topics.exists({ _id: node.topicId, published: true }))) throw new NotFoundException('Node not found');
    if (this.status(node, await this.done(userId)) === 'locked') throw new ForbiddenException('Finish the earlier nodes first');
    return node;
  }

  private async steps(userId: string, nodeId: string): Promise<string[]> {
    return (await this.progress.findOne({ userId, nodeId }))?.awardedSteps ?? [];
  }

  @Get('nodes/:id') async node(@Req() { user }: AuthRequest, @Param('id') nodeId: string): Promise<StudentNode> {
    const n = await this.open(user.id, nodeId);
    // Built field by field so answers and rubrics are never sent.
    return {
      id: n.id, topicId: String(n.topicId), title: n.title,
      cards: n.cards.map((c: any) => ({ title: c.title, text: c.text })),
      quiz: n.quiz.map((q: any) => ({ type: q.type, question: q.question, options: shuffle([...q.options]) })),
      task: { type: n.task.type, instructions: n.task.instructions },
      steps: await this.steps(user.id, n.id),
    };
  }

  @Post('nodes/:id/cards') @HttpCode(200)
  async cards(@Req() { user }: AuthRequest, @Param('id') nodeId: string) {
    await this.open(user.id, nodeId);
    await this.xp.award(user.id, nodeId, 'cards');
    return { ok: true };
  }

  @Post('nodes/:id/submissions') @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async submit(@Req() { user }: AuthRequest, @Param('id') nodeId: string, @Body() body: { text?: unknown }, @UploadedFile() file?: { buffer: Buffer }) {
    const node = await this.open(user.id, nodeId);
    const steps = await this.steps(user.id, nodeId);
    if (!steps.includes('quiz')) throw new ForbiddenException('Pass the quiz first');
    if (steps.includes('task')) throw new BadRequestException('You already passed this task');
    return this.grading.submit(user, node, body?.text, file?.buffer);
  }

  @Get('nodes/:id/submission') async latest(@Req() { user }: AuthRequest, @Param('id') nodeId: string) {
    await this.open(user.id, nodeId);
    return this.grading.latest(user.id, nodeId);
  }

  // answers[i] is the chosen option text, or the full list in the student's order.
  @Post('nodes/:id/quiz') @HttpCode(200)
  async quiz(@Req() { user }: AuthRequest, @Param('id') nodeId: string, @Body() body: { answers?: unknown }): Promise<QuizResult> {
    const n = await this.open(user.id, nodeId);
    if (!(await this.steps(user.id, nodeId)).includes('cards')) throw new ForbiddenException('Read the cards first');
    const answers = body?.answers;
    if (!Array.isArray(answers) || answers.length !== n.quiz.length) throw new BadRequestException('Answer every question');
    const correct: boolean[] = n.quiz.map((q: any, i: number) => {
      const given = answers[i];
      if (q.type === 'choice') return given === q.options[q.answer];
      return Array.isArray(given) && given.length === q.options.length && q.options.every((o: string, j: number) => given[j] === o);
    });
    const score = Math.round((100 * correct.filter(Boolean).length) / correct.length);
    if (score >= 70) await this.xp.award(user.id, nodeId, 'quiz');
    return { passed: score >= 70, score, correct };
  }
}
