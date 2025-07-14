import { useRouter } from 'next/navigation';

import { TableCell, TableRow } from '@/components/ui/table';

import { CourseType } from '@/types/course-type';

interface CourseRowProps {
  course: CourseType;
  teacherFilter: string;
  courseTypeFilter: string;
}

export function CourseRow({
  course,
  teacherFilter,
  courseTypeFilter,
}: CourseRowProps) {
  const router = useRouter();

  const numOnsiteStudents = course.numOnsiteStudents || 0;
  const numZoomStudents = course.numZoomStudents || 0;
  const numVideoStudents = course.numVideoStudents || 0;

  const onsiteCount = course.onsiteStudents?.length ?? 0;
  const zoomCount = course.zoomStudents?.length ?? 0;
  const videoCount = course.videoStudents?.length ?? 0;

  const courseTypeSuffix =
    courseTypeFilter === 'onsite'
      ? 'S'
      : courseTypeFilter === 'zoom'
      ? 'Z'
      : courseTypeFilter === 'video'
      ? 'V'
      : 'ALL';

  return (
    <TableRow
      className='transition-colors hover:bg-primary-blue-200 dark:hover:bg-slate-700'
      onClick={() =>
        router.push(`/course/${course.course_id}?type=${courseTypeSuffix}`)
      }
    >
      <TableCell className='font-medium align-top break-word whitespace-pre-wrap'>
        {course.course_name}
      </TableCell>
      <TableCell className='align-top text-nowrap'>
        {course.course_id}
      </TableCell>
      <TableCell className='align-top text-nowrap'>{course.day}</TableCell>
      <TableCell className='align-top text-nowrap'>{course.time}</TableCell>
      {courseTypeFilter === 'all' && (
        <TableCell className='align-top text-nowrap'>
          <span className='ml-9'>{onsiteCount + zoomCount + videoCount}</span>
        </TableCell>
      )}
      {courseTypeFilter === 'onsite' && (
        <TableCell className='align-top text-nowrap'>
          <span className='ml-9'>{onsiteCount}</span>
          {numOnsiteStudents > 0 && onsiteCount >= numOnsiteStudents && (
            <span className='text-red-500 ml-1'> (เต็ม)</span>
          )}
        </TableCell>
      )}
      {courseTypeFilter === 'zoom' && (
        <TableCell className='align-top text-nowrap'>
          <span className='ml-9'>{zoomCount}</span>
          {numZoomStudents > 0 && zoomCount >= numZoomStudents && (
            <span className='text-red-500 ml-1'> (เต็ม)</span>
          )}
        </TableCell>
      )}
      {courseTypeFilter === 'video' && (
        <TableCell className='align-top text-nowrap'>
          <span className='ml-9'>{videoCount}</span>
          {numVideoStudents > 0 && videoCount >= numVideoStudents && (
            <span className='text-red-500 ml-1'> (เต็ม)</span>
          )}
        </TableCell>
      )}
      {teacherFilter === 'all' && (
        <TableCell className='align-top text-nowrap'>
          {course.teacher}
        </TableCell>
      )}
    </TableRow>
  );
}
