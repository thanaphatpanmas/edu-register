import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema } from 'src/schemas/admin.schema';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { JwtModule } from '@nestjs/jwt';
import { Student, StudentSchema } from 'src/schemas/student.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { JWT_SECRET } from '../constant/env';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      { name: User.name, schema: UserSchema }, // Add User schema
      { name: Student.name, schema: StudentSchema }, // Add Student schema
      { name: Course.name, schema: CourseSchema }, // Add Course schema
    ]),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '3h' },
    }),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
