import { BadRequestException, Body, Controller, Get, HttpCode, Post, Put, Req, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { compare, hash } from 'bcryptjs';
import { Model } from 'mongoose';
import { AuthGuard, type AuthRequest } from './guards';

// In this app a "course" is a published topic. Only paid students have any.
@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(@InjectModel('Topic') private topics: Model<any>) {}

  @Get('me/profile') async profile(@Req() { user }: AuthRequest) {
    const topics = user.role === 'student' && user.paid ? await this.topics.find({ published: true }).sort('order') : [];
    return { name: user.details?.name || user.email.split('@')[0], details: user.details ?? {}, mode: 'ONLINE', courses: topics.map((t) => ({ _id: t.id, title: t.title, description: t.description })) };
  }

  @Put('me/details') async details(@Req() { user }: AuthRequest, @Body() body: Record<string, unknown>) {
    const clean = (key: string) => (typeof body?.[key] === 'string' ? (body[key] as string).trim().slice(0, 300) : '');
    user.details = { name: clean('name'), phone: clean('phone'), city: clean('city'), education: clean('education'), about: clean('about') };
    await user.save();
    return { ok: true };
  }

  @Post('auth/change-password') @HttpCode(200)
  async changePassword(@Req() { user }: AuthRequest, @Body() body: { current?: unknown; next?: unknown }) {
    const { current, next } = body ?? {};
    if (typeof next !== 'string' || next.length < 8) throw new BadRequestException('Use at least 8 characters');
    if (typeof current !== 'string' || !(await compare(current, user.passwordHash))) throw new BadRequestException('Current password is wrong');
    user.passwordHash = await hash(next, 12);
    await user.save();
    return { ok: true };
  }
}
