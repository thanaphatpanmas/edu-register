import {
  Controller,
  Get,
  Post,
  Body,
  //  Patch,
  Param,
  Query,
  NotFoundException,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { Course, CourseData } from 'src/schemas/course.schema';
import { JwtAuthGuard } from 'src/jwt-auth/jwt-auth.guard';
import { UpdateStudentNumbersDto } from './dto/update-course.dto';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('teacher-names')
  async getTeachers() {
    return await this.coursesService.getAllTeachers();
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getCourses(@Query('teacher') teacher?: string): Promise<Course[]> {
    return this.coursesService.getCoursesByTeacher(teacher);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':courseId')
  async getCourseById(
    @Param('courseId') courseId: string,
  ): Promise<CourseData> {
    const courseData: CourseData =
      await this.coursesService.getCourseById(courseId);
    if (!courseData) {
      throw new NotFoundException('Course not found');
    }
    return courseData;
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.coursesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('update-student-numbers')
  async updateStudentNumbers(@Body() body: UpdateStudentNumbersDto) {
    try {
      return await this.coursesService.updateCourseStudentNumbers(body);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
