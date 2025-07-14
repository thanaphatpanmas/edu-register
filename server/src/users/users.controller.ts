import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpException,
  HttpStatus,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangeUserCartStatus } from './dto/user-cart.dto';
import { UserOrderStatus } from 'src/schemas/user.schema';
import { JwtAuthGuard } from 'src/jwt-auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllUsers() {
    try {
      const users = await this.usersService.getAllUsers();
      return users; // Return the populated users
    } catch (error) {
      // Handle the error and send an appropriate response
      throw new HttpException(
        'Error fetching users and populating students: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('find-by-student/:studentId')
  async getUserByStudent(@Param('studentId') studentId: string) {
    return this.usersService.findUserByStudentId(studentId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('CheckSlip')
  async checkslip(@Body() body: { paymentImage: string }) {
    const { paymentImage } = body;
    if (!paymentImage) {
      throw new BadRequestException('Payment Image is required');
    }
    return this.usersService.checkSlip(paymentImage);
  }

  @Get('CheckQuota')
  async checkQuota() {
    return this.usersService.CheckQuota();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('cart-status')
  async updateCartStatus(@Body() body: ChangeUserCartStatus) {
    const { userId, rejectedAt, orderStatus } = body;

    if (!userId || !rejectedAt || !orderStatus) {
      throw new BadRequestException(
        'userId, rejectedAt, and orderStatus are required',
      );
    }

    switch (orderStatus) {
      case UserOrderStatus.PENDING:
      case UserOrderStatus.SUCCESS:
        return this.usersService.approveCart(body);

      case UserOrderStatus.REJECT:
        return this.usersService.rejectCart(body);

      case UserOrderStatus.DELETE:
        return this.usersService.deleteCart(body);

      default:
        throw new BadRequestException('Invalid orderStatus provided');
    }
  }

  @Patch('updateDiscount/:lineId')
  async applyDiscount(@Param('lineId') lineId: string): Promise<void> {
    return this.usersService.applyStudentDiscount(lineId);
  }

  @Patch('updateStudentAddress/:lineId')
  async updateStudentAddress(@Param('lineId') lineId: string): Promise<void> {
    return this.usersService.updateStudentAddress(lineId);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // @Get()
  // findAll() {
  //   return this.usersService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.usersService.findOne(+id);
  // }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }

  @Post('reset-cart-status')
  async resetAllCartItemsToPending(): Promise<{ message: string }> {
    try {
      await this.usersService.setAllCartItemsToPending();
      return { message: 'All cart items updated to pending.' };
    } catch (error) {
      // Handle the error and send an appropriate response
      throw new HttpException(
        'Error fetching users and populating students: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
// @Post('create-or-update')
// async createOrUpdateUser(@Body() createUserDto: CreateUserDto) {
//   const user = await this.usersService.createOrUpdateUser(createUserDto);
//   return user;
// }
