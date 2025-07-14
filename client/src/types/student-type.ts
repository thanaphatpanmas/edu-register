// MAIN DATA

export interface StudentType {
  address: string;
  course_id: string;
  course_name?: string; // ไม่ตรงกับ SCHEMA ใน DATABASE
  discount: number;
  isOld: boolean;
  isPaymentSuccess: boolean;
  name: string;
  nickname: string;
  priceAfterDiscount: number;
  priceBeforeDiscount: number;
  school: string;
  status: 'confirm' | 'pending' | 'reject';
  teacher: string;
  tel: string;
  user: string;
  _id: string;
}

export interface StudentInfoType {
  address: string;
  courses: StudentCourseType[];
  isOld: boolean;
  name: string;
  nickname: string;
  school: string;
  tel: string;
  user: string;
}

export interface StudentCourseType {
  _id: string;
  course_id: string;
  course_name: string;
  discount: number;
  isPaymentSuccess: boolean;
  priceAfterDiscount: number;
  priceBeforeDiscount: number;
  status: 'confirm' | 'pending' | 'reject';
  teacher: string;
}
