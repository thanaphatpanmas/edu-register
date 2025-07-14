import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Student, StudentSchema } from 'src/schemas/student.schema';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { Admin, AdminSchema } from 'src/schemas/admin.schema';
import { ConfigModule } from '@nestjs/config';
import { CoursesModule } from 'src/courses/courses.module';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from 'src/constant/env';
import { FormModule } from 'src/form/form.module';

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
    ConfigModule,
    CoursesModule,
    FormModule,
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService, MongooseModule],
})
export class UsersModule {}
