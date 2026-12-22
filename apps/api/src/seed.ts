import './env';
import 'reflect-metadata';
import { hash } from 'bcryptjs';
import mongoose from 'mongoose';
import { NodeModel, TopicModel } from './content.schema';
import { User, UserSchema } from './user.schema';

// [title, card, question, right, wrong, task, rubric]
const lessons = [
  ['Campaign structure', 'A campaign sets the objective. Ad sets choose audience, budget and placements. Ads are what people see.', 'Where do you choose the audience?', 'Ad set', 'Ad', 'Plan one campaign for a local bakery: objective, one ad set and one ad.', 'Names an objective|Describes an audience|Describes the ad'],
  ['Objectives', 'Pick the objective that matches the business result you want, such as traffic, leads or sales.', 'A shop wants online purchases. Which objective?', 'Sales', 'Awareness', 'Choose an objective for a gym collecting sign-up enquiries and explain why.', 'Chooses leads|Gives a relevant reason'],
  ['Audiences', 'Start from who the customer is: location, age and interests. You can also reach people who already engaged with you.', 'Who is in a retargeting audience?', 'People who already interacted', 'People who never heard of you', 'Describe a new audience and a retargeting audience for a bookshop.', 'Describes a new audience|Describes a retargeting audience'],
  ['Ad creative', 'A good ad shows one clear benefit and one call to action, and the image matches the message.', 'How many calls to action should one ad have?', 'One', 'As many as fit', 'Upload a screenshot of an ad mockup for a cafe. Hide personal details.', 'Shows a clear benefit|Has one call to action|Image matches the message'],
  ['Measuring results', 'CTR is clicks divided by impressions. Cost per result is spend divided by results.', '50 clicks from 1000 impressions is what CTR?', '5%', '0.5%', 'An ad spent 500 and got 25 leads. Give the cost per lead and one change you would test.', 'Cost per lead is 20|Suggests one specific test'],
];

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed in production');
  await mongoose.connect(process.env.MONGODB_URI!);
  const Users = mongoose.model(User.name, UserSchema);
  const password = 'demo-password';
  for (const [email, role, paid] of [['admin@demo.test', 'admin', false], ['paid@demo.test', 'student', true], ['unpaid@demo.test', 'student', false]] as const) {
    await Users.updateOne({ email }, { email, role, paid, passwordHash: await hash(password, 12) }, { upsert: true });
    console.log(`${email} / ${password}`);
  }
  if (!(await TopicModel.exists({ title: 'Meta Ads' }))) {
    const topic = await TopicModel.create({ title: 'Meta Ads', description: 'Beginner basics', published: true });
    let previous: mongoose.Types.ObjectId | undefined;
    for (const [order, [title, text, question, right, wrong, instructions, rubric]] of lessons.entries()) {
      const node = await NodeModel.create({
        topicId: topic._id, moduleTitle: 'Basics', title, order,
        prerequisiteIds: previous ? [previous] : [],
        cards: [{ title, text }],
        quiz: [{ type: 'choice', question, options: [right, wrong], answer: 0 }],
        task: { type: order === 3 ? 'screenshot' : 'text', instructions, rubric: rubric.split('|'), passScore: 70 },
      });
      previous = node._id;
    }
  }
  await mongoose.disconnect();
}
void main().catch((e) => { console.error(e); process.exit(1); });
