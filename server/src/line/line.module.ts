import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LineController } from './line.controller';
import { LineService } from './line.service';
import { CoursesModule } from '../courses/courses.module'; // นำเข้า CoursesModule
import { UsersModule } from 'src/users/users.module';
import { AdminModule } from 'src/admin/admin.module';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentsModule } from 'src/students/students.module';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserStateManagerModule } from 'src/user-state-manager/user-state-manager.module';

@Module({
  imports: [
    ConfigModule,
    CoursesModule, // เพิ่มเพื่อให้ CoursesService พร้อมใช้งาน
    UsersModule,
    AdminModule,
    StudentsModule,
    UserStateManagerModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [LineController],
  providers: [LineService],
  exports: [LineService],
})
export class LineModule {}
