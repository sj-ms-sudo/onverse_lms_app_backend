import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDoc } from './user.schema';

export type AuthRequest = { headers: { authorization?: string }; user: UserDoc };
const request = (ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthRequest>();

// Loads the user from the database, so role and paid are never taken from the token.
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, @InjectModel(User.name) private users: Model<User>) {}

  async canActivate(ctx: ExecutionContext) {
    const req = request(ctx);
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException();
    const payload = await this.jwt.verifyAsync<{ sub: string }>(token).catch(() => {
      throw new UnauthorizedException();
    });
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException();
    req.user = user;
    return true;
  }
}

@Injectable()
export class PaidGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const { user } = request(ctx);
    if (user.role !== 'student' || !user.paid) throw new ForbiddenException('Locked');
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    if (request(ctx).user.role !== 'admin') throw new ForbiddenException('Admins only');
    return true;
  }
}
