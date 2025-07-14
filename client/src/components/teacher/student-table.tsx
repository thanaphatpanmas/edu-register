import { Dispatch, SetStateAction } from 'react';

import { StudentRow } from '@/components/teacher/student-row';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { StudentType } from '@/types/student-type';

interface StudentTableProps {
  teacherFilter: string;
  handleSort: (key: keyof StudentType) => void;
  getSortIcon: (key: keyof StudentType | 'courseType') => JSX.Element | null;
  currentItems: StudentType[];
  totalPriceBeforeDiscount: number;
  totalPriceAfterDiscount: number;
}

export function StudentTable({
  teacherFilter,
  handleSort,
  getSortIcon,
  currentItems,
  totalPriceBeforeDiscount,
  totalPriceAfterDiscount,
}: StudentTableProps) {
  return (
    <Table className='w-full'>
      <TableHeader className='bg-primary-blue-400 dark:bg-gray-800 cursor-pointer '>
        <TableRow className='bg-primary-blue-400 dark:bg-gray-800'>
          {teacherFilter === 'all' && (
            <TableHead
              className='text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700 w-[8%]'
              onClick={() => handleSort('teacher')}
            >
              <span className='flex items-center gap-1 font-semibold text-white'>
                อาจารย์
                {getSortIcon('teacher')}
              </span>
            </TableHead>
          )}
          {[
            { key: 'name', label: 'ชื่อ' },
            { key: 'nickname', label: 'ชื่อเล่น' },
            { key: 'school', label: 'โรงเรียน' },
            { key: 'course_name', label: 'คอร์ส' },
            {
              key: 'courseType',
              label: 'ประเภท',
              className: 'justify-center',
            },
            {
              key: 'status',
              label: 'สถานะได้เรียน',
              className: 'justify-center',
            },
            {
              key: 'isPaymentSuccess',
              label: 'สถานะชำระเงิน',
              className: 'justify-center',
            },
            {
              key: 'discount',
              label: 'ส่วนลด (%)',
              className: 'justify-center',
            },
            {
              key: 'priceBeforeDiscount',
              label: 'ราคาก่อนลด',
              className: 'justify-center',
            },
            {
              key: 'priceAfterDiscount',
              label: 'ราคาหลังลด',
              className: 'justify-center',
            },
          ].map(({ key, label, className }) => (
            <TableHead
              key={key}
              className='text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700'
              onClick={() => handleSort(key as keyof StudentType)}
            >
              <span
                className={`flex items-center gap-1 font-semibold text-white ${className}`}
              >
                {label}
                {getSortIcon(key as keyof StudentType)}
              </span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {currentItems.length > 0 ? (
          currentItems.map((student: StudentType) => (
            <StudentRow
              key={student._id}
              student={student}
              teacherFilter={teacherFilter}
            />
          ))
        ) : (
          <TableRow className='hover:bg-primary-blue-200'>
            <TableCell
              colSpan={teacherFilter === 'all' ? 11 : 10}
              className='text-center py-4 text-gray-500'
            >
              ไม่พบคอร์สที่ตรงกับเงื่อนไข
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      <TableFooter>
        <TableRow className='bg-gray-50 dark:bg-gray-700'>
          <TableCell
            className='font-semibold text-gray-700 dark:text-gray-200'
            colSpan={teacherFilter === 'all' ? 9 : 8}
          >
            {totalPriceBeforeDiscount === 0 && totalPriceAfterDiscount === 0
              ? ''
              : 'ยอดรวมสุทธิ'}
          </TableCell>
          <TableCell className='font-semibold text-center text-gray-700 dark:text-gray-200'>
            {totalPriceBeforeDiscount === 0 ? '' : totalPriceBeforeDiscount}
          </TableCell>
          <TableCell className='font-semibold text-center text-green-500 dark:text-green-500'>
            {totalPriceAfterDiscount === 0 ? '' : totalPriceAfterDiscount}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

type StudentTableFooterProps = {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  setItemsPerPage: Dispatch<SetStateAction<number>>;
  setCurrentPage: Dispatch<SetStateAction<number>>;
};

export function StudentTableFooter({
  currentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
}: StudentTableFooterProps) {
  return (
    <footer className='flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200 dark:border-gray-700'>
      <section className='flex items-center gap-2'>
        <span className='text-sm text-gray-600 dark:text-gray-300'>แสดง</span>
        <Select
          value={itemsPerPage.toString()}
          onValueChange={(value: string) => {
            setItemsPerPage(Number(value));
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className='w-20'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='5'>5</SelectItem>
            <SelectItem value='10'>10</SelectItem>
            <SelectItem value='25'>25</SelectItem>
            <SelectItem value='50'>50</SelectItem>
          </SelectContent>
        </Select>
        <span className='text-sm text-gray-600 dark:text-gray-300'>
          รายการต่อหน้า
        </span>
      </section>
      <section className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          ก่อนหน้า
        </Button>
        <span className='text-sm text-gray-600 dark:text-gray-300'>
          หน้า {currentPage} จาก {totalPages}
        </span>
        <Button
          variant='outline'
          size='sm'
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
        >
          ถัดไป
        </Button>
      </section>
    </footer>
  );
}
