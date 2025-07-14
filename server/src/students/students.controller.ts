import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
  HttpStatus,
  UseGuards,
  HttpException,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import {
  AllTeacher,
  StudentAddressInfoOnPage,
  StudentGroup,
  StudentStatus,
} from 'src/schemas/student.schema';
import { Response } from 'express'; // Importing Response from express
import { JwtAuthGuard } from 'src/jwt-auth/jwt-auth.guard';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('unique-teachers')
  async getUniqueTeachers(): Promise<string[]> {
    return this.studentsService.getUniqueTeachers();
  }

  @UseGuards(JwtAuthGuard)
  @Get('all-teacher')
  async getAllTeacher(): Promise<{
    students: AllTeacher[];
    totalCostBeforeDiscount: number;
    totalCostAfterDiscount: number;
    totalBookCost: number;
  }> {
    return this.studentsService.getAllTeacher();
  }

  @UseGuards(JwtAuthGuard)
  @Get('by-teacher-grouped/:teacherName')
  async getStudentsByTeacherGrouped(
    @Param('teacherName') teacherName: string,
  ): Promise<{
    students: StudentGroup[];
    totalCostBeforeDiscount: number;
    totalCostAfterDiscount: number;
    totalBookCost: number;
  }> {
    return this.studentsService.getOneTeacherStudents(teacherName);
  }

  // Endpoint to generate and download the Excel report
  @UseGuards(JwtAuthGuard)
  @Get('cost-report')
  async generateStudentReport(@Res() res: Response) {
    try {
      // Call the service method to generate the report
      const excelBuffer =
        await this.studentsService.generateExcelReportForAllTeachers();

      // Set the headers to download the file as an Excel file
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="student-report.xlsx"',
      );

      // Send the Excel file as a response
      res.status(HttpStatus.OK).send(excelBuffer);
    } catch (error) {
      // Handle any errors that occur during report generation
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
        message: 'Error generating the report' + error,
      });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('report/:teacher')
  async getStudentReport(
    @Param('teacher') teacher: string,
    @Res() res: Response,
  ) {
    const buffer = await this.studentsService.generateExcelReport(teacher);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=student_report.xlsx',
    );
    res.send(buffer);
  } //localhost:8080/students/report/Alice Brown

  // Endpoint to generate and download the Excel report for students' information
  @UseGuards(JwtAuthGuard)
  @Get('students-address-excel')
  async getExcelReport(@Res() res: Response): Promise<void> {
    try {
      // Call the service to generate the Excel file
      const excelBuffer =
        await this.studentsService.generateStudentInfoExcelReport();

      // Set the headers for the response to indicate it's an Excel file
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename=student_report.xlsx',
      );

      // Send the Excel file buffer as a response
      res.send(excelBuffer);
    } catch (error) {
      // Handle errors (e.g., no students found)
      res.status(500).json({
        message: 'An error occurred while generating the report' + error,
      });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('student-page')
  async getStudentsGroupedByName(
    @Query('name') name?: string, // Optional query param
  ): Promise<StudentAddressInfoOnPage[]> {
    return this.studentsService.getStudentsGroupedByName(name);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('status/:id')
  async updateStudentStatus(
    @Param('id') studentId: string,
    @Body('status') newStatus: StudentStatus,
  ) {
    return this.studentsService.updateStatus(studentId, newStatus);
  }

  @Post()
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(+id, updateStudentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.studentsService.remove(+id);
  }

  @Post('reset-student-status')
  async resetAllStudentStatus(): Promise<{ message: string }> {
    try {
      await this.studentsService.setAllStudentsToPending();
      return { message: 'All student statuses set to pending.' };
    } catch (error) {
      throw new HttpException(
        'Failed to update student statuses.' + error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
