import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { Student, StudentSchema } from 'src/schemas/student.schema';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from 'src/constant/env';

@Module({
  imports: [
    MongooseModule.forFeature([
      //{ name: Admin.name, schema: AdminSchema },
      //{ name: User.name, schema: UserSchema }, // Add User schema
      { name: Student.name, schema: StudentSchema }, // Add Student schema
      { name: Course.name, schema: CourseSchema }, // Add Course schema
    ]),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '3h' },
    }),
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [CoursesService],
})
export class CoursesModule {}
