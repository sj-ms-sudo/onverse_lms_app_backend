import { BadGatewayException, Body, Controller, Get, NotFoundException, Param, Put, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema, isValidObjectId } from 'mongoose';
import { AdminGuard, AuthGuard, PaidGuard } from './guards';

// Uploads stay in crm_backend. This app only stores which topics each CRM video belongs to.
export const VideoLinkSchema = new Schema({ videoId: { type: String, required: true, unique: true }, topicIds: [String] });

let token = '';
async function crm<T = any>(path: string, retry = true): Promise<T> {
  const { CRM_API_URL: base, CRM_USERNAME: username, CRM_PASSWORD: password } = process.env;
  if (!base || !username || !password) throw new BadGatewayException('Videos are not set up yet');
  if (!token) {
    const login = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
    if (!login.ok) throw new BadGatewayException('Could not sign in to the video server');
    token = ((await login.json()) as { token: string }).token;
  }
  const res = await fetch(base + path, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401 && retry) { token = ''; return crm<T>(path, false); }
  if (!res.ok) throw new BadGatewayException('This video is not available right now');
  return res.json() as Promise<T>;
}

@Controller('admin/videos')
@UseGuards(AuthGuard, AdminGuard)
export class AdminVideosController {
  constructor(@InjectModel('VideoLink') private links: Model<any>) {}

  @Get() async list() {
    const [videos, links] = await Promise.all([crm<any[]>('/me/videos'), this.links.find()]);
    return videos.map((v) => ({ ...v, topicIds: links.find((l) => l.videoId === v._id)?.topicIds ?? [] }));
  }

  @Put(':id') async assign(@Param('id') videoId: string, @Body() body: { topicIds?: unknown }) {
    if (!isValidObjectId(videoId)) throw new NotFoundException();
    const topicIds = Array.isArray(body.topicIds) ? body.topicIds.filter((t) => typeof t === 'string') : [];
    await this.links.updateOne({ videoId }, { topicIds }, { upsert: true });
    return { ok: true };
  }
}

@Controller('me/videos')
@UseGuards(AuthGuard, PaidGuard)
export class StudentVideosController {
  constructor(@InjectModel('VideoLink') private links: Model<any>, @InjectModel('Topic') private topics: Model<any>) {}

  /** Ids of videos assigned to at least one published topic. */
  private async allowed() {
    const published = (await this.topics.find({ published: true }, '_id')).map((t) => String(t._id));
    return new Set<string>((await this.links.find({ topicIds: { $in: published } })).map((l) => l.videoId));
  }
  private async check(id: string) {
    if (!(await this.allowed()).has(id)) throw new NotFoundException('This video is not available.');
  }

  @Get() async list(@Query('course') course?: string) {
    let ids = await this.allowed();
    if (course) ids = new Set((await this.links.find({ topicIds: course })).map((l) => l.videoId).filter((v: string) => ids.has(v)));
    return (await crm<any[]>('/me/videos')).filter((v) => ids.has(v._id));
  }
  @Get(':id') async one(@Param('id') id: string) { await this.check(id); return crm(`/me/videos/${id}`); }
  @Get(':id/playback') async play(@Param('id') id: string) { await this.check(id); return crm(`/me/videos/${id}/playback`); }
}
