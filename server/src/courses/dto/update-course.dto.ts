import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}

export class UpdateStudentNumbersDto {
  @IsString()
  course_id: string;

  @IsNumber()
  @IsOptional()
  numOnsiteStudents!: number;

  @IsNumber()
  @IsOptional()
  numZoomStudents!: number;

  @IsNumber()
  @IsOptional()
  numVideoStudents!: number;
}
