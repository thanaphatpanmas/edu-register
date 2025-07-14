'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { StudentType } from '@/types/student-type';

interface DialogCartProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentType[];
}

export function DialogListComfirmedStudents({
  isOpen,
  onClose,
  students,
}: DialogCartProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-[600px] bg-white dark:bg-gray-800 rounded-lg shadow-lg'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold text-gray-800 dark:text-gray-100'>
            รายชื่อผู้ได้เรียน ({students.length} คน)
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className='sr-only'> </DialogDescription>
        <section className='overflow-y-auto max-h-[80vh]'>
          {students.length === 0 ? (
            <p className='text-center text-gray-500 dark:text-gray-400'>
              ยังไม่มีนักเรียนที่ได้รับการยืนยัน
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className='bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800'>
                  <TableHead className='text-gray-700 dark:text-gray-200 font-semibold'>
                    ชื่อ
                  </TableHead>
                  <TableHead className='text-gray-700 dark:text-gray-200 font-semibold'>
                    ชื่อเล่น
                  </TableHead>
                  <TableHead className='text-gray-700 dark:text-gray-200 font-semibold'>
                    โรงเรียน
                  </TableHead>
                  <TableHead className='text-gray-700 dark:text-gray-200 font-semibold'>
                    โทรศัพท์
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className='overflow-y-auto max-h-[40vh]'>
                {students.map((student, index) => (
                  <TableRow key={index}>
                    <TableCell className='text-gray-800 dark:text-gray-200'>
                      {student.name}
                    </TableCell>
                    <TableCell className='text-gray-800 dark:text-gray-200'>
                      {student.nickname}
                    </TableCell>
                    <TableCell className='text-gray-800 dark:text-gray-200'>
                      {student.school}
                    </TableCell>
                    <TableCell className='text-gray-800 dark:text-gray-200'>
                      {student.tel}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>

        <DialogClose asChild>
          <Button
            className='mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg'
            onClick={() => onClose}
          >
            ปิด
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
