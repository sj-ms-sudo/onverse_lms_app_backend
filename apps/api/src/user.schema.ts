import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class User {
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true }) email: string;
  @Prop({ type: String, required: true }) passwordHash: string;
  @Prop({ type: String, enum: ['student', 'admin'], default: 'student' }) role: 'student' | 'admin';
  @Prop({ type: Boolean, default: false }) paid: boolean;
  @Prop({ type: String, default: 'UTC' }) timezone: string;
  @Prop({ type: Number, enum: [20, 40, 60], default: 20 }) dailyGoalXp: number;
  @Prop({ type: Number, default: 0 }) xpTotal: number;
  @Prop({ type: { name: String, phone: String, city: String, education: String, about: String }, _id: false, default: {} })
  details: { name?: string; phone?: string; city?: string; education?: string; about?: string };
  @Prop({
    type: { current: Number, longest: Number, lastGoalDate: String },
    _id: false,
    default: () => ({ current: 0, longest: 0, lastGoalDate: null }),
  })
  streak: { current: number; longest: number; lastGoalDate: string | null };
}
export type UserDoc = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
