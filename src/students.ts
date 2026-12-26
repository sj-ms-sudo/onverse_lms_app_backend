import { BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param, Post, Put, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'bcryptjs';
import { Model, isValidObjectId } from 'mongoose';
import { AdminGuard, AuthGuard } from './guards';
import { User } from './user.schema';

const password = (value: unknown) => {
  if (typeof value !== 'string' || value.length < 8) throw new BadRequestException('Password needs at least 8 characters');
  return hash(value, 12);
};

// Every query is limited to role: student, so this screen can never change an admin.
@Controller('admin/students')
@UseGuards(AuthGuard, AdminGuard)
export class StudentsController {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  @Get() list() {
    return this.users.find({ role: 'student' }, 'email paid details').sort('email');
  }

  @Post() async add(@Body() body: { email?: unknown; password?: unknown }) {
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new BadRequestException('Enter a valid email');
    if (await this.users.exists({ email })) throw new ConflictException('That email already exists');
    await this.users.create({ email, passwordHash: await password(body.password), paid: true });
    return { ok: true };
  }

  @Put(':id') async edit(@Param('id') id: string, @Body() body: { paid?: unknown; password?: unknown }) {
    const changes: { paid?: boolean; passwordHash?: string } = {};
    if (typeof body?.paid === 'boolean') changes.paid = body.paid;
    if (body?.password !== undefined) changes.passwordHash = await password(body.password);
    const found = isValidObjectId(id) && (await this.users.findOneAndUpdate({ _id: id, role: 'student' }, changes));
    if (!found) throw new NotFoundException('Student not found');
    return { ok: true };
  }

  @Delete(':id') async remove(@Param('id') id: string) {
    const found = isValidObjectId(id) && (await this.users.findOneAndDelete({ _id: id, role: 'student' }));
    if (!found) throw new NotFoundException('Student not found');
    return { ok: true };
  }
}
