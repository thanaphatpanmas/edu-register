// import { useRouter } from 'next/navigation';

import { TableCell, TableRow } from '@/components/ui/table';

import { StudentType } from '@/types/student-type';

interface StudentRowProps {
  student: StudentType;
  teacherFilter: string;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function StudentRow({ student, teacherFilter }: StudentRowProps) {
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
      {teacherFilter === 'all' && (
        <TableCell className='font-medium align-top text-nowrap'>
          {student.teacher}
        </TableCell>
      )}
      <TableCell className='font-medium align-top break-word whitespace-pre-wrap'>
        {student.name}
      </TableCell>
      <TableCell className='font-medium align-top break-word whitespace-pre-wrap'>
        {student.nickname}
      </TableCell>
      <TableCell className='align-top break-word whitespace-pre-wrap'>
        {student.school}
      </TableCell>
      <TableCell className='align-top break-word whitespace-pre-wrap'>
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
      <TableCell className='align-top text-center'>
        <span
          className={`inline-block px-2 py-1 rounded-full border font-medium text-nowrap
      ${
        student.status === 'confirm'
          ? 'text-green-400 border-green-400 dark:bg-green-900/30'
          : student.status === 'reject'
          ? 'text-red-400 border-red-400 dark:bg-red-900/30'
          : 'text-yellow-400 border-yellow-400  dark:bg-yellow-900/30'
      }`}
        >
          {student.status === 'confirm'
            ? 'ยืนยันแล้ว'
            : student.status === 'reject'
            ? 'ปฏิเสธ'
            : 'รอดำเนินการ'}
        </span>
      </TableCell>
      <TableCell
        className={`align-top text-nowrap text-center ${
          student.isPaymentSuccess ? 'text-green-500' : 'text-red-500'
        }`}
      >
        {student.isPaymentSuccess ? '✅ ชำระแล้ว' : '❌ ยังไม่ชำระ'}
      </TableCell>
      <TableCell className='align-top text-nowrap text-center'>
        {student.discount && student.discount > 0
          ? `${parseFloat(
              Math.trunc(student.discount).toFixed(0),
            ).toLocaleString()} %`
          : '-'}
      </TableCell>
      <TableCell className='align-top text-nowrap text-center'>
        {parseFloat(
          Math.trunc(student.priceBeforeDiscount).toFixed(0),
        ).toLocaleString()}
      </TableCell>
      <TableCell className='align-top text-nowrap text-center text-green-500'>
        {parseFloat(
          Math.trunc(student.priceAfterDiscount).toFixed(0),
        ).toLocaleString()}
      </TableCell>
    </TableRow>
  );
}
