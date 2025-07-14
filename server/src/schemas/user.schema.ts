import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { StudentDocument } from './student.schema';

export type UserDocument = HydratedDocument<User>;

export type CartDocument = HydratedDocument<CartItem>;

export enum UserOrderStatus {
  PENDING = 'pending', // during add course to cart (not confirmed yet)
  SUCCESS = 'success',
  REJECT = 'reject',
  DELETE = 'delete',
}

export class CartItem {
  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }] })
  student: mongoose.Types.ObjectId[];

  @Prop({ type: String, required: false })
  paymentImage: string;

  @Prop({ type: Number, required: true })
  costBeforeDiscount: number;

  @Prop({ type: Number, required: true })
  costAfterDiscount: number;

  @Prop({ type: Number, required: true })
  discount: number;

  @Prop({ type: Number, required: true })
  numberOfCourse: number;

  @Prop({ type: Number, required: true })
  bookCost: number;

  @Prop({ type: Number, required: true })
  totalAfterDiscount: number;

  @Prop({ type: Number, required: false })
  refund?: number;

  @Prop({ type: Number, required: false })
  needToPay?: number;

  @Prop({ enum: UserOrderStatus })
  orderStatus: UserOrderStatus;

  @Prop({ default: false })
  isPaymentSuccess: boolean;

  @Prop({ type: Number })
  sendingPrice: number;

  @Prop({ default: false })
  rejectedAt: Date;
}

@Schema({ timestamps: true })
export class User {
  @Prop({ type: mongoose.Schema.Types.ObjectId, auto: true }) // Mongoose จะสร้าง _id อัตโนมัติ
  _id: mongoose.Types.ObjectId;

  @Prop({ required: true, unique: true, type: String })
  line_id: string;

  @Prop({ required: true })
  line_name: string;

  @Prop({ type: [CartItem], default: [] })
  cart: CartItem[];

  @Prop({ default: '' })
  address: string;

  @Prop({ required: true, type: Number, default: 0 })
  numberOfCourse: number;

  @Prop({ required: true, type: Number, default: 0 })
  discount: number;

  @Prop({ required: true, type: Number, default: 0 })
  totalBookCost: number;

  @Prop({ required: false, type: Number, default: 0 })
  totalCourseOnly?: number;

  @Prop({ required: true, type: Number, default: 0 })
  totalCost: number;

  @Prop({ required: true, default: false })
  isShippingIncluded: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);

export interface lineUserData {
  _id: mongoose.Types.ObjectId;
  line_id: string;
  line_name: string;
}

export interface PostForm {
  line: {
    line_id: string;
    line_name: string;
  };

  student: {
    name: string;
    nickname: string;
    tel: string;
    school: string;
    isOld: boolean;
    course_id: string[]; // Fixed syntax
  };

  address: string;
  isShippingIncluded: boolean;
}

export interface postNewAddress {
  line_id: string;
  newAddress: string;
}

interface UserDetails {
  _id: mongoose.Types.ObjectId;
  line_id: string;
  line_name: string;
  address: string;
  numberOfCourse: number;
  totalCost: number;
  discount: number;
  totalBookCost: number;
  isShippingIncluded: boolean;
}

export interface UpdatedCartItem {
  student: StudentDocument[]; // Array of student objects with updated fields
  paymentImage?: string;
  costBeforeDiscount: number;
  costAfterDiscount: number;
  discount: number;
  numberOfCourse: number;
  bookCost: number;
  totalAfterDiscount: number;
  orderStatus: UserOrderStatus;
  isPaymentSuccess: boolean;
  sendingPrice?: number;
  rejectedAt?: Date;
}

export interface UpdatedUserCart {
  user: UserDetails;
  cart: UpdatedCartItem[]; // Array of updated cart items
}
