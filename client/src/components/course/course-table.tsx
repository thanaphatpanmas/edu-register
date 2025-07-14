import { Dispatch, SetStateAction } from 'react';

import { CourseRow } from '@/components/course/course-row';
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
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { CourseType } from '@/types/course-type';

interface CourseTableProps {
  handleSort: (key: keyof CourseType | 'studentCount') => void;
  getSortIcon: (key: keyof CourseType | 'studentCount') => JSX.Element | null;
  courseTypeFilter: string;
  teacherFilter: string;
  currentItems: CourseType[];
}

export function CourseTable({
  handleSort,
  getSortIcon,
  courseTypeFilter,
  teacherFilter,
  currentItems,
}: CourseTableProps) {
  return (
    <Table className='w-full'>
      <TableHeader className='bg-primary-blue-400 dark:bg-gray-800 cursor-pointer '>
        <TableRow className='bg-primary-blue-400 dark:bg-gray-800'>
          {[
            { key: 'course_name', label: 'คอร์ส', width: 'w-[25%]' },
            { key: 'course_id', label: 'รหัสวิชา', width: 'w-[15%]' },
            { key: 'day', label: 'วันที่เรียน', width: 'w-[15%]' },
            { key: 'time', label: 'เวลาเรียน', width: 'w-[15%]' },
          ].map(({ key, label, width }) => (
            <TableHead
              key={key}
              className={`text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700 ${width}`}
              onClick={() => handleSort(key as keyof CourseType)}
            >
              <span className='flex items-center gap-1 font-semibold text-white'>
                {label}
                {getSortIcon(key as keyof CourseType)}
              </span>
            </TableHead>
          ))}
          <TableHead
            className='text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700 w-[15%]'
            onClick={() => handleSort('studentCount')}
          >
            <span className='flex items-center text-center gap-1 font-semibold text-white'>
              {courseTypeFilter === 'all'
                ? 'จำนวนนักเรียนทั้งหมด'
                : courseTypeFilter === 'onsite'
                ? 'จำนวนนักเรียน Onsite'
                : courseTypeFilter === 'zoom'
                ? 'จำนวนนักเรียน Zoom'
                : 'จำนวนนักเรียน Video'}
              {getSortIcon('studentCount')}
            </span>
          </TableHead>
          {teacherFilter === 'all' && (
            <TableHead
              className='text-nowrap hover:bg-primary-blue-500 dark:hover:bg-gray-700 w-[15%]'
              onClick={() => handleSort('teacher')}
            >
              <span className='flex items-center gap-1 font-semibold text-white'>
                อาจารย์
                {getSortIcon('teacher')}
              </span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {currentItems.length > 0 ? (
          currentItems.map((course: CourseType) => (
            <CourseRow
              key={course.course_id}
              course={course}
              teacherFilter={teacherFilter}
              courseTypeFilter={courseTypeFilter}
            />
          ))
        ) : (
          <TableRow className='hover:bg-primary-blue-200'>
            <TableCell
              colSpan={teacherFilter === 'all' ? 6 : 5}
              className='text-center py-4 text-gray-500'
            >
              ไม่พบคอร์สที่ตรงกับเงื่อนไข
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

type CourseTableFooterProps = {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  setItemsPerPage: Dispatch<SetStateAction<number>>;
  setCurrentPage: Dispatch<SetStateAction<number>>;
};

export function CourseTableFooter({
  currentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
}: CourseTableFooterProps) {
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
