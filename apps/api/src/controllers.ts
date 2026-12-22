import { BadRequestException, Body, ConflictException, Controller, Get, HttpCode, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import type { AuthResponse, Me } from '@app/shared';
import { compare, hash } from 'bcryptjs';
import { Model } from 'mongoose';
import { AdminGuard, AuthGuard, AuthRequest, PaidGuard } from './guards';
import { User } from './user.schema';

type Body_ = { email?: unknown; password?: unknown; timezone?: unknown } | undefined;

function credentials(body: Body_) {
  const { email, password } = body ?? {};
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) throw new BadRequestException('Enter a valid email');
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72)
    throw new BadRequestException('Password must be 8 to 72 characters');
  return { email: email.trim().toLowerCase(), password };
}

function validTimezone(tz: unknown) {
  if (typeof tz !== 'string') return 'UTC';
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return tz; } catch { return 'UTC'; }
}

@Controller('auth')
export class AuthController {
  constructor(private jwt: JwtService, @InjectModel(User.name) private users: Model<User>) {}

  private async token(id: string): Promise<AuthResponse> {
    return { token: await this.jwt.signAsync({ sub: id }) };
  }

  @Post('signup')
  async signup(@Body() body: Body_) {
    const { email, password } = credentials(body);
    try {
      // Only these fields are copied, so a request can never set role or paid.
      const user = await this.users.create({ email, passwordHash: await hash(password, 12), timezone: validTimezone(body?.timezone) });
      return this.token(user.id);
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw new ConflictException('Email already registered');
      throw e;
    }
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: Body_) {
    const { email, password } = credentials(body);
    const user = await this.users.findOne({ email });
    if (!user || !(await compare(password, user.passwordHash))) throw new UnauthorizedException('Wrong email or password');
    return this.token(user.id);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() { user }: AuthRequest): Me {
    return { id: user.id, email: user.email, role: user.role, paid: user.paid };
  }
}

@Controller()
export class AccessController {
  @Get('student/access')
  @UseGuards(AuthGuard, PaidGuard)
  student() { return { ok: true }; }

  @Get('admin/access')
  @UseGuards(AuthGuard, AdminGuard)
  admin() { return { ok: true }; }
}
