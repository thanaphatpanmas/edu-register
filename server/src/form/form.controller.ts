import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { FormService } from './form.service';
import { TeacherGroupedCoursesResponse } from 'src/schemas/course.schema';
import { lineUserData, UpdatedUserCart } from 'src/schemas/user.schema';
import { formSetUpData } from 'src/schemas/admin.schema';
import { FormDto, PostNewAddressDto } from './create-form.dto';

@Controller('form')
export class FormController {
  constructor(private readonly formService: FormService) {}

  @Get('allCourse')
  async getAllCourses(): Promise<TeacherGroupedCoursesResponse[]> {
    return this.formService.getAllCourses();
  }

  @Get('user/:lineId')
  async getUserByLineId(
    @Param('lineId') lineId: string,
  ): Promise<lineUserData | null> {
    const user = await this.formService.getUserByLineId(lineId);
    if (!user) {
      throw new NotFoundException(`User with lineId ${lineId} not found`);
    }
    return user;
  }

  // Endpoint to get user cart by lineId
  @Get('userCart/:lineId')
  async getUserCartByLineId(
    @Param('lineId') lineId: string,
  ): Promise<UpdatedUserCart | null> {
    try {
      const user = await this.formService.getUserCartByLineId(lineId);

      // If no user is found, throw a NotFoundException
      if (!user) {
        throw new NotFoundException(`User with line_id ${lineId} not found`);
      }

      return user; // Return the user object, which now includes updated cart items
    } catch (error) {
      // Handle any errors that occur in the service
      throw new Error(`Error fetching user cart by lineId: ${error.message}`);
    }
  }

  @Get('countStudentOnUser/:lineId')
  async getStudentCount(@Param('lineId') lineId: string): Promise<number> {
    return await this.formService.countStudentsInActiveCarts(lineId);
  }

  @Get('setupFormData')
  async getFormSetup(): Promise<formSetUpData | { message: string }> {
    const data = await this.formService.getFormSetupData();
    if (!data) {
      return { message: 'No admin data found' };
    }
    return data;
  }

  @Get('address/:lineId')
  async getUserAddress(
    @Param('lineId') lineId: string,
  ): Promise<{ address: string | null }> {
    if (!lineId) {
      throw new BadRequestException('lineId is required');
    }

    const address = await this.formService.getUserAddress(lineId);
    return { address };
  }

  @Post('updateAddress')
  async updateAddress(
    @Body() postNewAddress: PostNewAddressDto,
  ): Promise<string> {
    return await this.formService.updateUserAddressIfChanged(postNewAddress);
  }

  @Post('submitForm')
  async submitForm(@Body() formDto: FormDto) {
    try {
      // Call the processFormSubmission method in your service
      await this.formService.processFormSubmission(formDto);
      //console.log('✅ Form submitted successfully!');
      return { message: 'Form submitted successfully!' };
    } catch (error) {
      // Handle HttpException or any other errors
      if (error instanceof HttpException) {
        // ส่งต่อ error จาก service หรือจัดการเพิ่มเติมที่นี่
        throw error;
      }

      // กรณี error อื่นๆ เช่น database หรือข้อผิดพลาดอื่นๆ
      throw new InternalServerErrorException(`${error}`);
    }
  }

  @Delete('cart/:lineId')
  async deleteCartItemByLineId(@Param('lineId') lineId: string) {
    const updatedUser = await this.formService.deleteCartItemThatUnpaid(lineId);
    return {
      message: 'Cart items deleted successfully for unpaid students.',
      data: updatedUser,
    };
  }
}
