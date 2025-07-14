import { Module } from '@nestjs/common';
import { StudentsService } from './students.service';
import { StudentsController } from './students.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Student, StudentSchema } from 'src/schemas/student.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UsersService } from 'src/users/users.service';
import { Admin, AdminSchema } from 'src/schemas/admin.schema'; // เพิ่ม Admin
import { Course, CourseSchema } from 'src/schemas/course.schema'; // เพิ่ม Course
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET } from 'src/constant/env';
import { FormModule } from 'src/form/form.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Student.name, schema: StudentSchema },
      { name: User.name, schema: UserSchema },
      { name: Admin.name, schema: AdminSchema }, // เพิ่ม
      { name: Course.name, schema: CourseSchema }, // เพิ่ม
    ]),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '3h' },
    }),
    FormModule,
  ],
  controllers: [StudentsController],
  providers: [StudentsService, UsersService],
  exports: [StudentsService],
})
export class StudentsModule {}
