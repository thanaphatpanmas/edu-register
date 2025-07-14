import { Module } from '@nestjs/common';
import { CronService } from './cron.service';
import { UsersModule } from '../users/users.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema } from 'src/schemas/admin.schema';
@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      // { name: User.name, schema: UserSchema }, // Add User schema
      // { name: Student.name, schema: StudentSchema }, // Add Student schema
      // { name: Course.name, schema: CourseSchema }, // Add Course schema
    ]),
  ],
  providers: [CronService],
})
export class CronModule {}
