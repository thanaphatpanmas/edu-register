import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { UserOrderStatus } from './user.schema';

export type StudentDocument = HydratedDocument<Student>;

export enum StudentStatus {
  PENDING = 'pending',
  RESERVE = 'reserve', //reserve right of leanig course
  CONFIRM = 'confirm', //confirm right from admin
  REJECT = 'reject', //reject form being student in class
}

@Schema({ timestamps: true })
export class Student {
  _id: mongoose.Types.ObjectId;

  @Prop({ required: true })
  name: string;

  // No uniqueness on course_id because many students can have the same course
  @Prop({ required: true })
  course_id: string;

  @Prop({ required: false })
  course_type?: 'Onsite' | 'Zoom' | 'Video';

  @Prop({ required: false })
  course_name?: string;

  @Prop({ required: true })
  nickname: string;

  @Prop({ required: true })
  school: string;

  @Prop({ required: true })
  tel: string;

  @Prop({ required: true })
  teacher: string;

  @Prop({ required: true, default: '' })
  address: string;

  // Enum for StudentStatus
  @Prop({ required: true, enum: StudentStatus })
  status: StudentStatus;

  @Prop({ required: true, default: false })
  isPaymentSuccess: boolean;

  // Reference to User model via ObjectId
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  user: mongoose.Types.ObjectId;

  // Price fields
  @Prop({ required: true, type: Number, default: 0 })
  priceBeforeDiscount: number;

  @Prop({ required: true, type: Number, default: 0 })
  discount: number;

  @Prop({ required: true, type: Number, default: 0 })
  priceAfterDiscount: number;

  @Prop({ required: true, default: false })
  isOld: boolean;
}

// Generate the schema
export const StudentSchema = SchemaFactory.createForClass(Student);

// student-info.interface.ts
export interface StudentInfoOnCourse {
  _id: mongoose.Types.ObjectId; // Use ObjectId instead of string
  name: string;
  nickname: string;
  school: string;
  tel: string;
  status: StudentStatus;
  isPaymentSuccess: boolean;
  isOld: boolean;
  discount: number;
  priceAfterDiscount: number;
}

export interface StudentAddressInfoOnPage {
  name: string;
  nickname: string;
  school: string;
  tel: string;
  address: string;
  user: mongoose.Types.ObjectId;
  isOld: boolean;
  courses: {
    _id: mongoose.Types.ObjectId;
    course_id: string;
    course_name: string;
    teacher: string;
    status: StudentStatus;
    isPaymentSuccess: boolean;
    priceBeforeDiscount: number;
    discount: number;
    priceAfterDiscount: number;
  }[];
}

interface StudentCourseDetail {
  course_id: string;
  teacher: string;
  status: string;
  isPaymentSuccess: boolean;
  priceBeforeDiscount: number;
  discount: number;
  priceAfterDiscount: number;
}

export interface StudentAddressForExport {
  name: string;
  nickname: string;
  school: string;
  tel: string;
  address: string;
  data: StudentCourseDetail[];
}

export interface StudentGroup {
  name: string;
  data: StudentDocument[];
}

export interface AllTeacher {
  teacher: string;
  data: StudentGroup[];
}

export interface UserCartResponse {
  line_id: string;
  line_name: string;
  student: StudentWithCourseName[];
  paymentImage: string;
  costBeforeDiscount: number;
  costAfterDiscount: number;
  discount: number;
  numberOfCourse: number;
  bookCost: number;
  totalAfterDiscount: number;
  refund: number;
  needToPay: number;
  orderStatus: UserOrderStatus;
  isPaymentSuccess: boolean;
  sendingPrice: number;
  rejectedAt: Date;
}

export interface StudentWithCourseName {
  _id: Types.ObjectId | string;
  name: string;
  course_id: string;
  course_type?: 'Onsite' | 'Zoom' | 'Video';
  course_name: string | null; // <- your custom field
  nickname: string;
  school: string;
  tel: string;
  teacher: string;
  address: string;
  status: 'pending' | 'reserve' | 'confirm' | 'reject';
  isPaymentSuccess: boolean;
  user: Types.ObjectId | string;
  priceBeforeDiscount: number;
  discount: number;
  priceAfterDiscount: number;
  isOld: boolean;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}
