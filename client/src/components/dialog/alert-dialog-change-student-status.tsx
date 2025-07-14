import { CircleAlert } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { StudentType } from '@/types/student-type';

interface AlertDialogChangeStudentStatusProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentType[];
  handleChangeStudentStatus: (
    newStatus: string,
    student: StudentType,
    isHandleDialogConfirm: boolean,
  ) => Promise<void>;
}

export function AlertDialogChangeStudentStatus({
  isOpen,
  onClose,
  students,
  handleChangeStudentStatus,
}: AlertDialogChangeStudentStatusProps) {
  const handleConfirm = async () => {
    for (const studentId of students) {
      await handleChangeStudentStatus('confirm', studentId, true);
    }
    onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className='p-6 rounded-lg shadow-lg bg-white dark:bg-gray-900'>
        <AlertDialogHeader className='text-center sm:text-center'>
          <AlertDialogTitle className='flex items-center justify-center text-lg font-bold text-red-500 gap-2'>
            <CircleAlert className='w-6 h-6 text-red-500' />
            ยืนยันสถานะนักเรียนที่ยังไม่ได้ชำระเงินหรือไม่ ?
          </AlertDialogTitle>
          <AlertDialogDescription className='text-gray-600 dark:text-gray-300 text-sm'>
            รายชื่อนักเรียน
          </AlertDialogDescription>
          <ul className='text-lg font-semibold text-gray-800 dark:text-white text-center overflow-y-auto max-h-[80vh]'>
            {students.map((student, index) => (
              <li
                key={index}
                className='flex justify-center items-center gap-2'
              >
                👦🏻 {student.name}
              </li>
            ))}
          </ul>
        </AlertDialogHeader>
        <AlertDialogFooter className='flex justify-center gap-4 mt-2'>
          <AlertDialogCancel
            className='px-4 py-2 text-gray-600 bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition'
            onClick={onClose}
          >
            ยกเลิก
          </AlertDialogCancel>
          <AlertDialogAction
            className='px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition'
            onClick={handleConfirm}
          >
            ยืนยัน
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
