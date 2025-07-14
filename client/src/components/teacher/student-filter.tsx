import { Filter, GraduationCap, Search, User } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type StudentFilterProps = {
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  teacherFilter: string;
  setTeacherFilter: Dispatch<SetStateAction<string>>;
  teachers: string[] | null;
  courseTypeMap: {
    typeMap: {
      video: { suffix: string; priority: number };
      zoom: { suffix: string; priority: number };
      onsite: { suffix: string; priority: number };
    };
    suffixMap: Record<string, { type: string; priority: number }>;
  };
  courseTypeFilter: string;
  setCourseTypeFilter: Dispatch<SetStateAction<string>>;
  studentStatusFilter: string;
  setStudentStatusFilter: Dispatch<SetStateAction<string>>;
  paymentStatusFilter: string;
  setPaymentStatusFilter: Dispatch<SetStateAction<string>>;
};

export function StudentFilter({
  searchTerm,
  setSearchTerm,
  teacherFilter,
  setTeacherFilter,
  teachers,
  courseTypeFilter,
  setCourseTypeFilter,
  courseTypeMap,
  studentStatusFilter,
  setStudentStatusFilter,
  paymentStatusFilter,
  setPaymentStatusFilter,
}: StudentFilterProps) {
  return (
    <section className='gap-4 w-full flex items-center'>
      {/* SEARCH BAR */}
      <article className='relative flex-1 items-center'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500' />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder='ค้นหาชื่อ, ชื่อเล่น, โรงเรียน, คอร์ส'
          className='pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white'
        />
      </article>

      {/* TEACHER FILTER */}
      <Select
        value={teacherFilter}
        onValueChange={(value) => setTeacherFilter(value)}
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='เลือกอาจารย์' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600'>
            <div className='flex items-center gap-2'>
              <GraduationCap className='h-4 w-4' />
              <span>ทั้งหมด</span>
            </div>
          </SelectItem>
          {(teachers ?? []).map((teacher: string) => (
            <SelectItem
              key={teacher}
              value={teacher}
              className='dark:focus:bg-gray-600'
            >
              <div className='flex items-center gap-2'>
                <User className='h-4 w-4' />
                <span>{teacher}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* COURSE TYPE FILTER */}
      <Select
        value={courseTypeFilter}
        onValueChange={(value) =>
          setCourseTypeFilter(
            value as keyof typeof courseTypeMap.suffixMap | 'all',
          )
        }
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะ' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600 '>
            ประเภทคอร์ส
          </SelectItem>
          <SelectItem
            value='onsite'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            onsite
          </SelectItem>
          <SelectItem
            value='zoom'
            className='text-blue-500 focus:text-blue-600 dark:focus:text-blue-500 dark:focus:bg-gray-600'
          >
            zoom
          </SelectItem>
          <SelectItem
            value='video'
            className='text-yellow-500 focus:text-yellow-600 dark:focus:text-yellow-500 dark:focus:bg-gray-600'
          >
            video
          </SelectItem>
        </SelectContent>
      </Select>

      {/* STUDENT STATUS FILTER */}
      <Select
        value={studentStatusFilter}
        onValueChange={setStudentStatusFilter}
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะได้เรียน' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600 '>
            สถานะได้เรียน
          </SelectItem>
          <SelectItem
            value='confirm'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            ยืนยัน
          </SelectItem>
          <SelectItem
            value='reject'
            className='text-red-500 focus:text-red-600 dark:focus:text-red-500 dark:focus:bg-gray-600'
          >
            ปฎิเสธ
          </SelectItem>
          <SelectItem
            value='pending'
            className='text-yellow-500 focus:text-yellow-600 dark:focus:text-yellow-500 dark:focus:bg-gray-600'
          >
            รอดำเนินการ
          </SelectItem>
        </SelectContent>
      </Select>

      {/* PAYMENT STATUS FILTER */}
      <Select
        value={paymentStatusFilter}
        onValueChange={setPaymentStatusFilter}
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะการจ่ายเงิน' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600'>
            สถานะชำระเงิน
          </SelectItem>
          <SelectItem
            value='payment'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            ชำระเงินเสร็จสิ้น
          </SelectItem>
          <SelectItem
            value='non-payment'
            className='text-red-500 focus:text-red-600 dark:focus:text-red-500 dark:focus:bg-gray-600'
          >
            ยังไม่ชำระเงิน
          </SelectItem>
        </SelectContent>
      </Select>
    </section>
  );
}
