import { StudentRow } from '@/components/course/[id]/student-row';
import { Button } from '@/components/ui/button';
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
  showStudentType: boolean;
  filteredStudents: StudentType[];
  handleChangeStudentStatus: (
    newStatus: string,
    student: StudentType,
    isHandleDialogConfirm: boolean,
    isBulk?: boolean,
  ) => Promise<void>;
  refetchCourse: () => void;
  enrolledStudents: StudentType[];
  handleBulkConfirm: () => Promise<void>;
}

export function StudentTable({
  showStudentType,
  filteredStudents,
  handleChangeStudentStatus,
  refetchCourse,
  enrolledStudents,
  handleBulkConfirm,
}: StudentTableProps) {
  return (
    <article className='w-full rounded-xl shadow-lg bg-white dark:bg-gray-800 overflow-hidden'>
      <Table className='w-full'>
        <TableHeader>
          <TableRow className='bg-primary-blue-400 dark:bg-gray-700 dark:from-gray-700 dark:to-gray-800'>
            {showStudentType && (
              <TableHead className='text-white dark:text-gray-200 font-semibold'>
                ประเภท
              </TableHead>
            )}
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              ชื่อ
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              ชื่อเล่น
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              โรงเรียน
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              โทรศัพท์
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              ส่วนลด
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold'>
              ราคา
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold text-center'>
              สถานะชำระเงิน
            </TableHead>
            <TableHead className='text-white dark:text-gray-200 font-semibold text-center'>
              สถานะได้เรียน
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredStudents?.map((student) => (
            <StudentRow
              key={student._id}
              student={student}
              handleChangeStudentStatus={(newStatus, student) =>
                handleChangeStudentStatus(newStatus, student, false)
              }
              refetchCourse={refetchCourse}
              showStudentType={showStudentType}
            />
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className='bg-gray-50 dark:bg-gray-700'>
            {filteredStudents?.length === 0 ? (
              <TableCell
                className='text-center text-red-500 dark:text-red-400 font-semibold py-4'
                colSpan={showStudentType ? 9 : 8}
              >
                {enrolledStudents?.length === 0
                  ? 'ตอนนี้ยังไม่มีนักเรียนที่ลงทะเบียน'
                  : 'ไม่มีนักเรียนตรงกับเงื่อนไข'}
              </TableCell>
            ) : (
              <>
                <TableCell
                  className='font-semibold text-gray-700 dark:text-gray-200'
                  colSpan={showStudentType ? 7 : 6}
                >
                  นักเรียนทั้งหมด
                </TableCell>
                <TableCell className='text-center text-gray-700 dark:text-gray-200'>
                  {filteredStudents.length}
                </TableCell>
                <TableCell className='text-center'>
                  <Button
                    onClick={handleBulkConfirm}
                    className='bg-transparent border border-green-500 text-green-500 hover:bg-green-500 hover:text-white dark:border-green-400 dark:text-green-400 dark:bg-slate-700 dark:hover:bg-green-400 dark:hover:text-white font-semibold px-4 py-1 rounded-lg transition-colors'
                  >
                    ยืนยันทั้งหมด
                  </Button>
                </TableCell>
              </>
            )}
          </TableRow>
        </TableFooter>
      </Table>
    </article>
  );
}
