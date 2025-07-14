import clsx from 'clsx';

// import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TableCell, TableRow } from '@/components/ui/table';

import { StudentType } from '@/types/student-type';

interface StudentRowProps {
  student: StudentType;
  studentStatus: { [key: string]: string };
  handleChangeStudentStatus: (
    value: string,
    student: StudentType,
    ishandleConfirm: boolean,
  ) => void;
  studentTypeFilter: string;
}

export function StudentRow({
  student,
  studentStatus,
  handleChangeStudentStatus,
  studentTypeFilter,
}: StudentRowProps) {
  // const router = useRouter();
  // const courseIdWithoutLastChar = student.course_id.slice(0, -1);
  const courseTypeSuffix = student.course_id.slice(-1);

  const courseTypeMap: Record<string, string> = {
    S: '[onsite]',
    Z: '[zoom]',
    V: '[video]',
  };

  const courseType = courseTypeMap[courseTypeSuffix] ?? 'unknown';

  return (
    <TableRow
      // onClick={() =>
      //   router.push(
      //     `/course/${courseIdWithoutLastChar}?type=${courseTypeSuffix}`,
      //   )
      // }
      className='transition-colors hover:bg-primary-blue-200 dark:hover:bg-slate-700'
    >
      {studentTypeFilter === 'all' && (
        <TableCell
          className={`font-medium align-top text-nowrap ${
            student.isOld ? 'text-green-500' : 'text-blue-500'
          }`}
        >
          {student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'}
        </TableCell>
      )}
      <TableCell className='font-medium break-word whitespace-pre-wrap align-top'>
        {student.name}
      </TableCell>
      <TableCell className='break-word whitespace-pre-wrap align-top'>
        {student.nickname}
      </TableCell>
      <TableCell className='break-all whitespace-pre-wrap align-top'>
        {student.school}
      </TableCell>
      <TableCell className='break-word whitespace-pre-wrap align-top'>
        {student.course_name}
      </TableCell>
      <TableCell
        className={`align-top text-nowrap text-center ${
          courseType === '[onsite]'
            ? 'text-green-500'
            : courseType === '[zoom]'
            ? 'text-blue-500'
            : courseType === '[video]'
            ? 'text-yellow-500'
            : ''
        }`}
      >
        {courseType === '[onsite]'
          ? 'Onsite'
          : courseType === '[zoom]'
          ? 'Zoom'
          : courseType === '[video]'
          ? 'Video'
          : ''}
      </TableCell>
      <TableCell className='align-top text-nowrap text-center'>
        {student.tel}
      </TableCell>
      <TableCell className='break-word whitespace-pre-wrap align-top'>
        {student.address}{' '}
      </TableCell>
      <TableCell
        className={clsx(
          'align-top text-nowrap text-center',
          student.isPaymentSuccess ? 'text-green-500' : 'text-red-500',
        )}
      >
        {student.isPaymentSuccess ? '✅ ชำระแล้ว' : '❌ ยังไม่ชำระ'}
      </TableCell>
      <TableCell className='break-all whitespace-pre-wrap w-24 align-top text-center'>
        <DropdownMenu>
          <DropdownMenuTrigger
            className='w-24 h-fit'
            asChild
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant='outline'
              size='sm'
              className={clsx(
                'text-sm py-1 px-2',
                studentStatus[student._id] === 'pending' &&
                  'text-yellow-500 hover:text-yellow-600 dark:hover:text-yellow-400',
                studentStatus[student._id] === 'confirm' &&
                  'text-green-500 hover:text-green-600 dark:hover:text-green-400',
                studentStatus[student._id] === 'reject' &&
                  'text-red-500 hover:text-red-600 dark:hover:text-red-400',
              )}
            >
              {studentStatus[student._id] === 'confirm'
                ? 'ยืนยันแล้ว'
                : studentStatus[student._id] === 'reject'
                ? 'ปฏิเสธ'
                : 'รอดำเนินการ'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
            <DropdownMenuLabel>สถานะ</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={studentStatus[student._id]}
              onValueChange={(value) =>
                handleChangeStudentStatus(value, student, false)
              }
            >
              <DropdownMenuRadioItem value='pending'>
                <span className='text-yellow-500'>รอดำเนินการ</span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='confirm'>
                <span className='text-green-500'>ยืนยัน</span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='reject'>
                <span className='text-red-500'>ปฏิเสธ</span>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
