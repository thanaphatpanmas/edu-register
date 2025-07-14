import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdminModule } from './admin/admin.module';
import { StudentsModule } from './students/students.module';
import { CoursesModule } from './courses/courses.module';
import { UsersModule } from './users/users.module';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { LineModule } from './line/line.module';
import { UserStateManagerModule } from './user-state-manager/user-state-manager.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CronService } from './cron/cron.service';
import { ScheduleModule } from '@nestjs/schedule';
import { CronModule } from './cron/cron.module';
import { FormModule } from './form/form.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost:27017',
    ),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, 'slips'),
      serveRoot: '/slips/',
    }),
    AdminModule,
    StudentsModule,
    CoursesModule,
    UsersModule,
    LineModule,
    UserStateManagerModule,
    CronModule,
    FormModule,
  ],
  controllers: [AppController],
  providers: [AppService, CronService],
})
export class AppModule {}
