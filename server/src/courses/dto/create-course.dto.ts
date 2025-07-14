import { IsString, IsOptional, IsNumber, Matches } from 'class-validator';
export class CreateCourseDto {}
export class CourseColumnDto {
  @IsString()
  Course_ID: string;

  @IsString()
  Teacher: string;

  @IsString()
  Course_Name: string;

  @IsOptional()
  @IsNumber()
  Number_of_Zoom_Students?: number;

  @IsOptional()
  @IsNumber()
  Number_of_Onsite_Students?: number;

  @IsOptional()
  @IsNumber()
  Number_of_Video_Students?: number;

  @IsString()
  Day: string;

  @IsString()
  Time: string;

  @IsNumber()
  OnsitePrice: number;

  @IsNumber()
  ZoomPrice: number;

  @IsNumber()
  VideoPrice: number;

  @IsString()
  @Matches(/^(TRUE|FALSE)$/, {
    message: 'isOnsite must be "TRUE" or "FALSE"',
  })
  isOnsite: string;

  @IsString()
  @Matches(/^(TRUE|FALSE)$/, {
    message: 'isZoom must be "TRUE" or "FALSE"',
  })
  isZoom: string;

  @IsString()
  @Matches(/^(TRUE|FALSE)$/, {
    message: 'isVideo must be "TRUE" or "FALSE"',
  })
  isVideo: string;
}
