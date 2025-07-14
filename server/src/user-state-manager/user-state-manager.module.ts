import { Module } from '@nestjs/common';
import { StudentsModule } from 'src/students/students.module';
import { AdminModule } from 'src/admin/admin.module';
import { UsersModule } from 'src/users/users.module';
import { CoursesModule } from 'src/courses/courses.module';
import { UserStateManagerService } from './user-state-manager.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule,
    CoursesModule,
    UsersModule,
    AdminModule,
    StudentsModule,
  ],
  providers: [UserStateManagerService],
  exports: [UserStateManagerService],
})
export class UserStateManagerModule {}
