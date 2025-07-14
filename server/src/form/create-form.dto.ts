import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  ValidateNested,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

class LineDto {
  @IsString()
  @IsNotEmpty()
  line_id: string;

  @IsString()
  @IsNotEmpty()
  line_name: string;
}

class StudentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  nickname: string;

  @IsString()
  school: string;

  @IsString()
  @IsNotEmpty()
  // Optional: You can add a regex to ensure it contains only digits
  @Matches(/^[0-9]+$/, { message: 'เบอร์โทรศัพท์ต้องเป็นตัวเลขเท่านั้น' })
  tel: string;

  @IsBoolean()
  isOld: boolean;

  @IsArray()
  @IsString({ each: true }) // Ensures each element in the array is a string
  course_id: string[];
}

export class FormDto {
  @ValidateNested()
  @Type(() => LineDto)
  line: LineDto;

  @ValidateNested()
  @Type(() => StudentDto)
  student: StudentDto;

  @IsString()
  address: string;

  @IsBoolean()
  isSending: boolean;
}

export class PostNewAddressDto {
  @IsString()
  line_id: string;

  @IsString()
  newAddress: string;
}
