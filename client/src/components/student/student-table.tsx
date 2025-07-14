import { Dispatch, SetStateAction } from 'react';

import { StudentRow } from '@/components/student/student-row';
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
  studentTypeFilter: string;
  handleSort: (key: keyof StudentType | 'courseType') => void;
  getSortIcon: (key: keyof StudentType | 'courseType') => JSX.Element | null;
  currentItems: StudentType[];
  studentStatus: { [key: string]: string };
  handleChangeStudentStatus: (
    newStatus: string,
    student: StudentType,
    isHandleDialogConfirm: boolean,
  ) => Promise<void>;
  sortedData: StudentType[];
}

export function StudentTable({
  studentTypeFilter,
  handleSort,
  getSortIcon,
  currentItems,
  studentStatus,
  handleChangeStudentStatus,
  sortedData,
}: StudentTableProps) {
  return (
    <Table className='w-full'>
      <TableHeader>
        <TableRow className='cursor-pointer  bg-primary-blue-400 dark:bg-gray-800 '>
          {studentTypeFilter === 'all' && (
            <TableHead
              className='p-4 text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700'
              onClick={() => handleSort('isOld')}
            >
              <span className='flex gap-1 font-semibold text-white'>
                ประเภท
                {getSortIcon('isOld')}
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
              key: 'tel',
              label: 'โทรศัพท์',
              className: 'justify-center',
            },
            { key: 'address', label: 'ที่อยู่' },
            {
              key: 'isPaymentSuccess',
              label: 'สถานะชำระเงิน',
              className: 'justify-center',
            },
            {
              key: 'status',
              label: 'สถานะได้เรียน',
              className: 'justify-center',
            },
          ].map(({ key, label, className }) => (
            <TableHead
              key={key}
              className='p-4 text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700'
              onClick={() => handleSort(key as keyof StudentType)}
            >
              <span
                className={`flex gap-1 font-semibold text-white ${className}`}
              >
                {label}
                {getSortIcon(key as keyof StudentType)}
              </span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      {/* LIST STUDENTS */}
      <TableBody>
        {currentItems.length > 0 ? (
          currentItems.map((student: StudentType) => (
            <StudentRow
              key={student._id}
              student={student}
              studentStatus={studentStatus}
              handleChangeStudentStatus={handleChangeStudentStatus}
              studentTypeFilter={studentTypeFilter}
            />
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={studentTypeFilter === 'all' ? 10 : 9}
              className='text-center py-8 text-gray-500'
            >
              ไม่พบข้อมูลนักเรียนที่ตรงกับเงื่อนไข
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      <TableFooter>
        <TableRow className='bg-gray-50 dark:bg-gray-800'>
          <TableCell
            colSpan={studentTypeFilter === 'all' ? 9 : 8}
            className='text-gray-700 dark:text-gray-300 font-semibold'
          >
            {sortedData.length === 0 ? '' : 'นักเรียนทั้งหมด'}
          </TableCell>
          <TableCell className='text-start font-bold text-gray-900 dark:text-gray-100'>
            <span className='ml-10'>
              {sortedData.length === 0 ? '' : sortedData.length}
            </span>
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
