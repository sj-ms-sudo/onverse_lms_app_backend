import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { AdminGuard, AuthGuard } from './guards';

type Data = Record<string, any>;

function id(value: unknown) {
  if (typeof value !== 'string' || !isValidObjectId(value)) throw new BadRequestException('Invalid id');
  return value;
}
const invalid = (e: Error): never => {
  if (e.name === 'ValidationError' || e.name === 'CastError') throw new BadRequestException(e.message);
  throw e;
};

@Controller('admin')
@UseGuards(AuthGuard, AdminGuard)
export class ContentController {
  constructor(@InjectModel('Topic') private topics: Model<any>, @InjectModel('Node') private nodes: Model<any>) {}

  @Get('topics') listTopics() { return this.topics.find().sort('order'); }

  @Post('topics') async addTopic(@Body() body: Data) {
    return this.topics.create({ ...body, order: await this.topics.countDocuments() }).catch(invalid);
  }

  @Put('topics/:id') editTopic(@Param('id') topicId: string, @Body() body: Data) {
    return this.topics.findByIdAndUpdate(id(topicId), body, { runValidators: true, new: true }).catch(invalid);
  }

  @Delete('topics/:id') async deleteTopic(@Param('id') topicId: string) {
    await this.topics.findByIdAndDelete(id(topicId));
    await this.nodes.deleteMany({ topicId });
    return { ok: true };
  }

  @Get('nodes') listNodes(@Query('topicId') topicId: string) {
    return this.nodes.find({ topicId: id(topicId) }).sort('order');
  }

  @Post('nodes') async addNode(@Body() body: Data) {
    const node = new this.nodes({ ...body, order: await this.nodes.countDocuments({ topicId: id(body.topicId) }) });
    return this.save(node);
  }

  @Put('nodes/:id') async editNode(@Param('id') nodeId: string, @Body() body: Data) {
    const node = await this.nodes.findById(id(nodeId));
    if (!node) throw new NotFoundException();
    const { topicId: _topic, _id, order: _order, ...changes } = body;
    node.set(changes);
    return this.save(node);
  }

  @Delete('nodes/:id') async deleteNode(@Param('id') nodeId: string) {
    await this.nodes.findByIdAndDelete(id(nodeId));
    await this.nodes.updateMany({}, { $pull: { prerequisiteIds: nodeId } });
    return { ok: true };
  }

  @Put('order') async reorder(@Body() body: { kind: string; ids: string[] }) {
    const model = body.kind === 'topics' ? this.topics : this.nodes;
    await Promise.all(body.ids.map((x, order) => model.updateOne({ _id: id(x) }, { order })));
    return { ok: true };
  }

  private async save(node: any) {
    await node.validate().catch(invalid);
    if (!node.cards.length || !node.quiz.length || !node.task?.rubric.length)
      throw new BadRequestException('A node needs cards, quiz questions and a rubric');
    for (const q of node.quiz)
      if (q.options.length < 2 || (q.type === 'choice' && !q.options[q.answer]))
        throw new BadRequestException('Each question needs 2+ options and a valid answer');

    const all = await this.nodes.find({ topicId: node.topicId }, 'prerequisiteIds');
    const graph = new Map<string, string[]>(all.map((n) => [n.id, n.prerequisiteIds.map(String)]));
    const wanted: string[] = node.prerequisiteIds.map(String);
    if (wanted.some((p) => !graph.has(p))) throw new BadRequestException('Prerequisites must be in the same topic');
    const seen = new Set<string>();
    const stack = [...wanted];
    while (stack.length) {
      const next = stack.pop()!;
      if (next === node.id) throw new BadRequestException('Circular prerequisites');
      if (!seen.has(next)) { seen.add(next); stack.push(...(graph.get(next) ?? [])); }
    }
    return node.save();
  }
}
