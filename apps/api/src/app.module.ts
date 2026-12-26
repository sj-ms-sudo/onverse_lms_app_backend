import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentController } from './content';
import { MeController } from './me';
import { StudentsController } from './students';
import { AdminVideosController, StudentVideosController, VideoLinkSchema } from './videos';
import { NodeSchema, TopicSchema } from './content.schema';
import { ProgressSchema, StudentController } from './student';
import { DailyActivitySchema, XpService } from './xp';
import { GradingService, SubmissionSchema } from './grading';
import { AccessController, AuthController } from './controllers';
import { AdminGuard, AuthGuard, PaidGuard } from './guards';
import { User, UserSchema } from './user.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: process.env.MONGODB_URI }) }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }, { name: 'Topic', schema: TopicSchema }, { name: 'Node', schema: NodeSchema }, { name: 'Progress', schema: ProgressSchema }, { name: 'DailyActivity', schema: DailyActivitySchema }, { name: 'Submission', schema: SubmissionSchema }, { name: 'VideoLink', schema: VideoLinkSchema }]),
    JwtModule.registerAsync({ useFactory: () => ({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '7d' } }) }),
  ],
  controllers: [AuthController, AccessController, ContentController, StudentController, AdminVideosController, StudentVideosController, MeController, StudentsController],
  providers: [AuthGuard, PaidGuard, AdminGuard, XpService, GradingService],
})
export class AppModule {}
