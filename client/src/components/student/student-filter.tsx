import { Download, Filter, Search } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Button } from '@/components/ui/button';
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
  studentTypeFilter: string;
  setStudentTypeFilter: Dispatch<SetStateAction<string>>;
  courseTypeFilter: string;
  setCourseTypeFilter: Dispatch<SetStateAction<string>>;
  courseTypeMap: {
    typeMap: {
      video: { suffix: string; priority: number };
      zoom: { suffix: string; priority: number };
      onsite: { suffix: string; priority: number };
    };
    suffixMap: Record<string, { type: string; priority: number }>;
  };
  addressStatusFilter: string;
  setAddressStatusFilter: Dispatch<SetStateAction<string>>;
  paymentStatusFilter: string;
  setPaymentStatusFilter: Dispatch<SetStateAction<string>>;
  studentStatusFilter: string;
  setStudentStatusFilter: Dispatch<SetStateAction<string>>;
  handleExportStudent: () => void;
};

export function StudentFilter({
  searchTerm,
  setSearchTerm,
  studentTypeFilter,
  setStudentTypeFilter,
  courseTypeFilter,
  setCourseTypeFilter,
  courseTypeMap,
  addressStatusFilter,
  setAddressStatusFilter,
  paymentStatusFilter,
  setPaymentStatusFilter,
  studentStatusFilter,
  setStudentStatusFilter,
  handleExportStudent,
}: StudentFilterProps) {
  return (
    <section className='flex flex-col gap-4'>
      {/* SEARCH BAR */}
      <article className='relative items-center'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500' />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder='ค้นหาชื่อ, ชื่อเล่น, โรงเรียน, คอร์ส, โทรศัพท์, ที่อยู่'
          className='pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white'
        />
      </article>

      <article className='flex items-center gap-4'>
        {/* STUDENT TYPE FILTER */}
        <Select value={studentTypeFilter} onValueChange={setStudentTypeFilter}>
          <SelectTrigger className='border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
            <Filter className='mr-2 h-4 w-4' />
            <SelectValue placeholder='กรองตามประเภทนักเรียน' />
          </SelectTrigger>
          <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
            <SelectItem value='all' className='dark:focus:bg-gray-600'>
              ประเภทนักเรียน
            </SelectItem>
            <SelectItem
              value='นักเรียนเก่า'
              className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
            >
              นักเรียนเก่า
            </SelectItem>
            <SelectItem
              value='นักเรียนใหม่'
              className='text-blue-500 focus:text-blue-600 dark:focus:text-blue-500 dark:focus:bg-gray-600'
            >
              นักเรียนใหม่
            </SelectItem>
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
          <SelectTrigger className=' border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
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

        {/* ADDRESS STATUS FILTER */}
        <Select
          value={addressStatusFilter}
          onValueChange={setAddressStatusFilter}
        >
          <SelectTrigger className=' border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
            <Filter className='mr-2 h-4 w-4' />
            <SelectValue placeholder='กรองตามที่อยู่' />
          </SelectTrigger>
          <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
            <SelectItem value='all' className='dark:focus:bg-gray-600'>
              สถานะที่อยู่
            </SelectItem>
            <SelectItem
              value='มีที่อยู่'
              className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
            >
              มีที่อยู่
            </SelectItem>
            <SelectItem
              value='รับเอง'
              className='text-blue-500 focus:text-blue-600 dark:focus:text-blue-500 dark:focus:bg-gray-600'
            >
              รับเอง
            </SelectItem>
          </SelectContent>
        </Select>

        {/* PAYMENT STATUS FILTER */}
        <Select
          value={paymentStatusFilter}
          onValueChange={setPaymentStatusFilter}
        >
          <SelectTrigger className=' border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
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

        {/* STUDENT STATUS FILTER */}
        <Select
          value={studentStatusFilter}
          onValueChange={setStudentStatusFilter}
        >
          <SelectTrigger className=' border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
            <Filter className='mr-2 h-4 w-4' />
            <SelectValue placeholder='กรองตามสถานะ' />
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

        {/* EXPORT */}
        <Button
          className='max-w-44 bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2 rounded-lg shadow-md transition-colors'
          onClick={handleExportStudent}
        >
          <Download className='h-4 w-4' />
          Export
        </Button>
      </article>
    </section>
  );
}
