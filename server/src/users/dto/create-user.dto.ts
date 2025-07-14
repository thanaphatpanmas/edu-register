import { IsString, IsArray, IsBoolean } from 'class-validator';
import { CreateStudentDto } from 'src/students/dto/create-student.dto'; // Import CreateStudentDto for validation

export class CreateUserDto {
  @IsString()
  line_id: string;

  @IsString()
  line_name: string;

  @IsArray()
  student: CreateStudentDto[]; // Array of students (use CreateStudentDto for validation)

  @IsString()
  address: string;

  @IsBoolean()
  isOld: boolean;
}
