// MAIN DATA

import { StudentType } from '@/types/student-type';

export interface SendPaymentMessageResponse {
  success: boolean;
  data: {
    sentMessages: {
      id: string;
      quoteToken: string;
    }[];
  };
}

export interface DeleteCartResponse {
  message: string;
  data: DeleteCartData;
}

export interface DeleteCartData {
  _id: string;
  line_id: string;
  line_name: string;
  cart: [];
  address: string;
  numberOfCourse: number;
  discount: number;
  totalBookCost: number;
  totalCost: number;
  isShippingIncluded: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
  needToPay: number;
}

export interface Root {
  message: string;
  data: Data;
}

export interface Data {
  _id: string;
  line_id: string;
  line_name: string;
  cart: [];
  address: string;
  numberOfCourse: number;
  discount: number;
  totalBookCost: number;
  totalCost: number;
  isShippingIncluded: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
  needToPay: number;
}

export interface filteredStudent {
  _id: string;
  name: string;
  course_id: string;
  nickname: string;
  school: string;
  tel: number;
  teacher: string;
  address: string;
  status: string;
  isPaymentSuccess: boolean;
  user: string;
  priceBeforeDiscount: number;
  discount: number;
  priceAfterDiscount: number;
  isOld: boolean;
  courses: CourseCart[];
}

export interface CourseCart {
  course_id: string;
  teacher: string;
  priceBeforeDiscount: number;
}

export interface CartType {
  cart: CartItemType[];
  user: UserType;
}

export interface CartItemType {
  bookCost: number;
  costAfterDiscount: number;
  costBeforeDiscount: number;
  discount: number;
  isPaymentSuccess: boolean;
  needToPay: number;
  numberOfCourse: number;
  orderStatus: 'pending' | 'success' | 'reject' | 'delete';
  paymentImage: string;
  rejectedAt: string;
  sendingPrice: number;
  student: StudentType[];
  totalAfterDiscount: number;
}

export interface UserType {
  address: string;
  discount: number;
  isShippingIncluded: boolean;
  line_id: string;
  line_name: string;
  needToPay: number;
  numberOfCourse: number;
  totalBookCost: number;
  totalCost: number;
  _id: string;
}
