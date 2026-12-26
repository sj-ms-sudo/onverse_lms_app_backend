import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema, Types } from 'mongoose';
import { computeStreak, localDate } from './streak';
import { User } from './user.schema';

export const DailyActivitySchema = new Schema(
  {
    userId: { type: Types.ObjectId, required: true },
    date: { type: String, required: true },
    goalXp: { type: Number, required: true },
    xpEarned: { type: Number, default: 0 },
    goalMet: { type: Boolean, default: false },
  },
  { collection: 'dailyActivity' },
);
DailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

const XP = { cards: 5, quiz: 10, task: 20 };

@Injectable()
export class XpService {
  constructor(
    @InjectModel('Progress') private progress: Model<any>,
    @InjectModel('DailyActivity') private activity: Model<any>,
    @InjectModel(User.name) private users: Model<User>,
  ) {}

  // `at` is when the work was submitted, which decides the day it counts for.
  async award(userId: string, nodeId: string, step: keyof typeof XP, at = new Date()) {
    const key = { userId, nodeId };
    await this.progress.updateOne(key, { $setOnInsert: { status: 'started' } }, { upsert: true });
    // Only one request can add the step, so XP is given once.
    const added = await this.progress.updateOne({ ...key, awardedSteps: { $ne: step } }, { $push: { awardedSteps: step } });
    if (!added.modifiedCount) return;

    const user = await this.users.findByIdAndUpdate(userId, { $inc: { xpTotal: XP[step] } }, { new: true });
    if (!user) return;
    const day = { userId, date: localDate(at, user.timezone) };
    // goalXp is fixed at the day's first activity, so later goal changes start the next day.
    await this.activity.updateOne(day, { $inc: { xpEarned: XP[step] }, $setOnInsert: { goalXp: user.dailyGoalXp } }, { upsert: true });
    const met = await this.activity.updateOne({ ...day, goalMet: false, $expr: { $gte: ['$xpEarned', '$goalXp'] } }, { goalMet: true });
    if (!met.modifiedCount) return;

    const days = await this.activity.find({ userId, goalMet: true }, 'date');
    await this.users.updateOne({ _id: userId }, { streak: computeStreak(days.map((d) => d.date)) });
  }
}
