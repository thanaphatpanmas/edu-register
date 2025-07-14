import React from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { GroupedCourse } from '@/types/course-type';

interface defaultValue {
  type: 'onsite' | 'zoom' | 'video';
  coursesId: string;
}

interface CourseSelectionTableProps {
  group: GroupedCourse;
  groupIndex: number;
  teacherCourse: { originalIndex: number };
  defaultValue: defaultValue[];
  handleCheckboxChange: (id: string, checked: boolean) => void;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function CourseSelectionTable({
  group,
  groupIndex,
  teacherCourse,
  defaultValue,
  handleCheckboxChange,
}: CourseSelectionTableProps) {
  return (
    <Table className='table rounded-md bg-gray-100 text-black mb-4'>
      <TableHeader>
        <TableRow>
          <TableHead className='w-48'>ชื่อคอร์ส</TableHead>
          <TableHead>
            Onsite{' '}
            {group.onsitePrice !== null && (
              <span className='text-xs w-full text-center text-nowrap'>
                {parseFloat(
                  Math.trunc(group.onsitePrice).toFixed(0),
                ).toLocaleString()}{' '}
                บ.
              </span>
            )}
          </TableHead>
          <TableHead>
            Zoom{' '}
            {group.zoomPrice !== null && (
              <span className='text-xs w-full text-center text-nowrap'>
                {parseFloat(
                  Math.trunc(group.zoomPrice).toFixed(0),
                ).toLocaleString()}{' '}
                บ.
              </span>
            )}
          </TableHead>
          <TableHead>
            Video{' '}
            {group.videoPrice !== null && (
              <span className='text-xs w-full text-center text-nowrap'>
                {parseFloat(
                  Math.trunc(group.videoPrice).toFixed(0),
                ).toLocaleString()}{' '}
                บ.
              </span>
            )}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {group.courses.map((course, courseIndex) => {
          const courseKey =
            course.course_id ||
            `${teacherCourse.originalIndex}-${groupIndex}-${courseIndex}`;

          const renderCell = (
            type: 'onsite' | 'zoom' | 'video',
            isAvailable: boolean,
            isFull: boolean,
          ) => {
            if (!isAvailable)
              return <span className='text-xs text-gray-400'>ไม่เปิด</span>;
            if (isFull)
              return <span className='text-xs text-red-500'>เต็ม</span>;

            return (
              <Checkbox
                checked={defaultValue?.some(
                  (v) => v.type === type && v.coursesId === courseKey,
                )}
                onCheckedChange={(checked: boolean) =>
                  handleCheckboxChange(
                    `${type}-${teacherCourse.originalIndex}-${groupIndex}-${courseIndex}`,
                    checked,
                  )
                }
                id={`${type}-${teacherCourse.originalIndex}-${groupIndex}-${courseIndex}`}
              />
            );
          };

          return (
            <TableRow key={courseIndex}>
              <TableCell className='w-48'>
                <div className='flex flex-col gap-1'>
                  <p className='text-sm font-medium text-gray-900'>
                    {course.course_name}
                  </p>
                  <p className='text-xs text-gray-500'>
                    {course.day} {course.time}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                {renderCell('onsite', !!course.isOnsite, !!course.isOnsiteFull)}
              </TableCell>
              <TableCell>
                {renderCell('zoom', !!course.isZoom, !!course.isZoomFull)}
              </TableCell>
              <TableCell>
                {renderCell('video', !!course.isVideo, !!course.isVideoFull)}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
