export interface Address {
  recipient: string;
  phone: string;
  province: string;
  fullAddress: string;
  postalCode: string;
}

export interface FormData {
  fullName: string;
  nickname: string;
  school: string;
  phone: string;
  studentType: string;
  deliveryOption: string;
}

export interface FormDataBody {
  line: Line;
  student: Student;
  address: string;
  isSending: boolean;
}

interface Line {
  line_id: string;
  line_name: string;
}

interface Student {
  name: string;
  nickname: string;
  school: string;
  tel: string;
  isOld: boolean;
  course_id: string[];
}

export interface GeneralSettings {
  first_start: string;
  first_end: string;
  second_start: string;
  second_end: string;
  bank_account: string;
  discount2: number;
  discount3: number;
  bookPrice: number;
  sendingPrice: number;
  deadLine: number;
  Bank_Code: string;
  BanK_account_name: string;
  BanK_account_number: string;
}

export interface addressResponse {
  address: string;
}
