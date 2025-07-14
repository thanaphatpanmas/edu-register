// MAIN DATA

export interface StudentType {
  _id: string;
  name: string;
  course_id: string;
  course_name: string;
  course_type: string;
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
}

export interface StudentInfoType {
  name?: string;
  nickname?: string;
  school?: string;
  tel?: string;
  data: StudentType[];
  address?: string;
  user?: string;
}

export interface TeacherGroupedResponse {
  students: StudentInfoType[];
  totalCostBeforeDiscount: number;
  totalCostAfterDiscount: number;
  totalBookCost: number;
}

export interface AllTeacherResponse {
  students: {
    teacher: string;
    data: StudentInfoType[];
  }[];
  totalCostBeforeDiscount: number;
  totalCostAfterDiscount: number;
  totalBookCost: number;
}

export interface ExportStudentType {
  อาจารย์?: string;
  ชื่อ?: string;
  ชื่อเล่น?: string;
  โรงเรียน?: string;
  รหัสคอร์ส?: string;
  สถานะได้เรียน?: string;
  สถานะชำระเงิน?: string;
  'ส่วนลด (%)'?: number;
  ราคาก่อนลด?: number;
  ราคาหลังลด?: number;
}
