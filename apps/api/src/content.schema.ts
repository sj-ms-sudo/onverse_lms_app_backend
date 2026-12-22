import { Schema, Types, model } from 'mongoose';

export const TopicSchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: false },
});

const text = { type: String, required: true, trim: true };
export const NodeSchema = new Schema({
  topicId: { type: Types.ObjectId, required: true, index: true },
  moduleTitle: text,
  title: text,
  order: { type: Number, default: 0 },
  prerequisiteIds: [{ type: Types.ObjectId }],
  cards: [{ _id: false, title: text, text }],
  // choice: answer is the index of the right option. order: options are stored in the right order.
  quiz: [{ _id: false, type: { type: String, enum: ['choice', 'order'], required: true }, question: text, options: [text], answer: { type: Number, default: 0 } }],
  task: {
    type: { type: String, enum: ['text', 'screenshot'], required: true },
    instructions: text,
    rubric: [text],
    passScore: { type: Number, required: true, min: 0, max: 100 },
  },
});

export const TopicModel = model('Topic', TopicSchema);
export const NodeModel = model('Node', NodeSchema);
