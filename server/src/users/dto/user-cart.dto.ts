import { StudentStatus } from 'src/schemas/student.schema';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsMongoId,
  IsString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { UserOrderStatus } from 'src/schemas/user.schema';

export class StudentCartDto {
  _id: Types.ObjectId;
  name: string;
  course_id: string;
  status: StudentStatus;
  isPaymentSuccess: boolean;
  priceBeforeDiscount: number;
  discount: number;
  priceAfterDiscount: number;
  totalCostBeforeDiscount: number;
  totalCostAfterDiscount: number;
}

export class CartDto {
  paymentImage: string | null;
  student: StudentCartDto[];
}

export class UserCartDto {
  _id: Types.ObjectId;
  line_id: string;
  line_name: string;
  cart: CartDto[];
  address: string;
  isOld: boolean;
  numberOfCourse: number;
  discount: number;
  orderStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateCartItemDto {
  @IsArray()
  @IsMongoId({ each: true })
  @Type(() => String)
  student: Types.ObjectId[];

  @IsString()
  paymentImage: string;

  @IsNumber()
  costBeforeDiscount: number;

  @IsNumber()
  costAfterDiscount: number;

  @IsNumber()
  discount: number;

  @IsNumber()
  numberOfCourse: number;

  @IsNumber()
  bookCost: number;

  @IsNumber()
  totalAfterDiscount: number;

  @IsNumber()
  @IsOptional()
  needToPay?: number;

  @IsNumber()
  @IsOptional()
  refund?: number;

  @IsEnum(UserOrderStatus)
  orderStatus: UserOrderStatus;

  @IsBoolean()
  isPaymentSuccess: boolean;

  @IsNumber()
  sendingPrice: number;

  @IsDate()
  rejectedAt: Date; // Assuming it's a boolean to track rejection status (you can adjust this based on your needs)
}

export class ChangeUserCartStatus {
  @IsMongoId()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsOptional()
  paymentImage?: string;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  rejectedAt: Date;

  @IsEnum(UserOrderStatus)
  @IsNotEmpty()
  orderStatus: UserOrderStatus;
}
