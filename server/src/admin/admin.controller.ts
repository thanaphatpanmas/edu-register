import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  UploadedFile,
  UseInterceptors,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { CourseColumn } from 'src/schemas/course.schema';
import { JwtAuthGuard } from 'src/jwt-auth/jwt-auth.guard';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload-payment')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('paymentMethod') paymentMethod: string,
    @Res() res: Response,
  ) {
    try {
      const filePath = await this.adminService.handleFileUpload(file);

      res.sendFile(filePath, (err) => {
        if (err) {
          console.error(err);
          res.status(500).send('Error sending file');
        }
      });
    } catch (error) {
      res.status(400).send(error);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('upload-excel')
  @UseInterceptors(FileInterceptor('file'))
  async uploadExcel(@UploadedFile() file: Express.Multer.File) {
    try {
      if (!file) {
        throw new Error('ไม่พบไฟล์ที่อัปโหลด');
      }

      const excelData = await this.adminService.parseExcelFile(file);
      const result = await this.adminService.createCoursesFromExcel(excelData);

      return {
        result,
      };
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการอัปโหลด Excel:', error);
      throw new Error(`${error}`);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-excel-template')
  downloadTemplate(@Res() res: Response) {
    const filePath = this.adminService.generateCourseTemplate();
    res.download(filePath); // Sends the template file as a response for download
  } //localhost:8080/admin/download-excel-template

  @UseGuards(JwtAuthGuard)
  @Get('export-courses-to-excel')
  async exportCourses(@Res() res: Response) {
    const filePath = await this.adminService.exportCoursesToExcel();
    res.download(filePath); // Sends the file as a response for download
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }

  @Post('Login')
  async login(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.login(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.adminService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('show-course-from-excel')
  async getCourses(): Promise<CourseColumn[]> {
    return this.adminService.getCourses();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-bookPrice')
  async updateBookPrice(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updateBookPrice(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('update-sendingPrice')
  async updateSendingPrice(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updateSendingPrice(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-discount2')
  async updateDiscount_for_2_course(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updateDiscount_for_2_course(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-discount3')
  async updateDiscount_for_3_course(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updateDiscount_for_3_course(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-deadLine')
  async updatedeadLine(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updatedeadLine(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-Bankaccount')
  async updateBankaccount(@Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.updateBankaccount(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-Round1')
  async updatedateRound1(@Body() updateAdminDto: UpdateAdminDto) {
    //console.log('time', updateAdminDto);
    return this.adminService.updatedateRound1(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('Update-Round2')
  async updatedateRound2(@Body() updateAdminDto: UpdateAdminDto) {
    //console.log('time', updateAdminDto);
    return this.adminService.updatedateRound2(updateAdminDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin_setting')
  async admin_setting() {
    return this.adminService.admin_setting();
  }

  // @UseGuards(JwtAuthGuard) // ใช้การตรวจสอบ JWT Token
  @Get('payment-image')
  getImage(@Res() res: Response) {
    const uploadDir = path.join(process.cwd(), 'uploads'); // ใช้ process.cwd() เพื่อให้แน่ใจว่า path ถูกต้อง
    const filePath = path.join(uploadDir, 'paymentMethod.jpg');
    const filePath2 = path.join(uploadDir, 'paymentMethod.png');
    const filePath3 = path.join(uploadDir, 'paymentMethod');

    // ตรวจสอบว่าไฟล์ .jpg หรือ .png มีอยู่ในโฟลเดอร์ uploads
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath); // ถ้ามี paymentMethod.jpg ส่งไฟล์นั้น
    }

    if (fs.existsSync(filePath2)) {
      return res.sendFile(filePath2); // ถ้ามี paymentMethod.png ส่งไฟล์นั้น
    }

    if (fs.existsSync(filePath3)) {
      return res.sendFile(filePath3); // ถ้ามี paymentMethod ส่งไฟล์นั้น
    }

    // ถ้าไม่พบไฟล์ใด ๆ ส่งสถานะ 404
    return res.status(404).json({ message: 'File not found' });
  }
  @UseGuards(JwtAuthGuard)
  @Delete('reSeason')
  async deleteAllData() {
    const result = await this.adminService.deleteAllData();
    return { message: result };
  }
}
