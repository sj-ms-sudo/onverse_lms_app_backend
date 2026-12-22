import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentController } from './content';
import { NodeSchema, TopicSchema } from './content.schema';
import { ProgressSchema, StudentController } from './student';
import { AccessController, AuthController } from './controllers';
import { AdminGuard, AuthGuard, PaidGuard } from './guards';
import { User, UserSchema } from './user.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: process.env.MONGODB_URI }) }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }, { name: 'Topic', schema: TopicSchema }, { name: 'Node', schema: NodeSchema }, { name: 'Progress', schema: ProgressSchema }]),
    JwtModule.registerAsync({ useFactory: () => ({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '7d' } }) }),
  ],
  controllers: [AuthController, AccessController, ContentController, StudentController],
  providers: [AuthGuard, PaidGuard, AdminGuard],
})
export class AppModule {}
