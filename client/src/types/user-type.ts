// MAIN DATA

import { StudentType } from '@/types/student-type';

export interface CartItemType {
  address: string;
  bookCost: number;
  costAfterDiscount: number;
  costBeforeDiscount: number;
  discount: number;
  isPaymentSuccess: boolean;
  line_name: string;
  needToPay: number;
  numberOfCourse: number;
  orderStatus: 'pending' | 'success' | 'reject' | 'delete';
  paymentImage: string;
  rejectedAt: string;
  sendingPrice: number;
  student: StudentType[];
  totalAfterDiscount: number;
  userId: string;
}

export interface UserType {
  address: string;
  cart: CartItemType[];
  createdAt: string;
  discount: number;
  isShippingIncluded: boolean;
  line_id: string;
  line_name: string;
  needToPay: number;
  numberOfCourse: number;
  totalBookCost: number;
  totalCost: number;
  updatedAt: string;
  _id: string;
}
