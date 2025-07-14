// import { useRouter } from 'next/navigation';

import { StudentType } from '@/types/student-type';

interface StudentCartProps {
  student: StudentType;
}

export function StudentCart({ student }: StudentCartProps) {
  // const router = useRouter();

  // const courseIdWithoutLastChar = student.course_id.slice(0, -1);
  // const courseTypeSuffix = student.course_id.slice(-1);

  return (
    <section
      // onClick={() => {
      //   router.push(
      //     `/course/${courseIdWithoutLastChar}?type=${courseTypeSuffix}`,
      //   );
      // }}
      className='flex flex-col gap-2 w-full h-fit rounded-xl shadow-md bg-primary-blue-400 hover:bg-primary-blue-500 dark:hover:bg-slate-900 text-white dark:bg-slate-800/50 p-4'
    >
      {/* NAME */}
      <span className='font-bold'>
        {student.status === 'confirm'
          ? '✅'
          : student.status === 'reject'
          ? '❌'
          : student.status === 'pending'
          ? '⏳'
          : '👦🏻'}{' '}
        ชื่อ:{' '}
        <span className='font-normal break-words whitespace-normal'>
          {student.nickname}
        </span>
        <span className='text-xs text-gray-200'>
          {' '}
          ({student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'})
        </span>
      </span>

      {/* SCHOOL */}
      <span className='font-bold break-words whitespace-normal'>
        🏫 โรงเรียน: {student.school}
      </span>

      {/* COURSE */}
      <span className='font-bold break-words whitespace-normal'>
        📚 คอร์ส:{' '}
        {student.course_name ? student.course_name : student.course_id}
        <span className='text-xs text-gray-200'>
          {' '}
          [
          {{
            S: 'onsite',
            Z: 'zoom',
            V: 'video',
          }[student.course_id.slice(-1)] ?? 'ไม่ทราบประเภท'}
          ]
        </span>
      </span>
    </section>
  );
}
