import { IsString, IsEnum, IsNumber } from 'class-validator';
import { StudentStatus } from 'src/schemas/student.schema'; // StudentStatus enum

export class CreateStudentDto {
  @IsString()
  name: string;

  @IsString()
  course_id: string;

  @IsString()
  nickname: string;

  @IsString()
  school: string;

  @IsNumber()
  tel: string;

  @IsEnum(StudentStatus)
  status: StudentStatus;

  @IsNumber()
  priceBeforeDiscount: number;

  // @IsBoolean()
  // isDiscount: boolean;

  @IsNumber()
  discount: number;

  @IsNumber()
  priceAfterDiscount: number;

  @IsString()
  teacher: string;

  @IsString()
  address: string;
}

export interface StudentDto {
  name: string;
  course_id: string;
  nickname: string;
  school: string;
  tel: string;
  isOld: boolean;
}
