import { Calendar, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import 'dayjs/locale/th';

import { CourseSelectionTable } from '@/components/register/course-selection-table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';

import { SelectedCourse, TeacherCourses } from '@/types/course-type';

interface CourseSelectionProps {
  courses: TeacherCourses;
  defaultValue?: SelectedCourse[];
  onCheckboxChange: (values: SelectedCourse[]) => void;
  dateRoundLabel: string;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function CourseSelection({
  courses,
  defaultValue = [],
  onCheckboxChange,
  dateRoundLabel,
}: CourseSelectionProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const filteredCourses = courses
    ?.map((teacherCourse, originalIndex) => ({
      ...teacherCourse,
      originalIndex,
    }))
    .filter((teacherCourse) => {
      const teacherMatches = teacherCourse.teacher
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const courseMatches = teacherCourse.groupedCourses.some((group) =>
        group.courses.some((course) =>
          course.course_name.toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      );
      return teacherMatches || courseMatches;
    });

  const handleCheckboxChange = (value: string, checked: boolean) => {
    const currentValues = Array.isArray(defaultValue) ? defaultValue : [];
    const [type, teacherIndex, groupIndex, courseIndex] = value.split('-');
    const teacherIdx = parseInt(teacherIndex, 10);
    const groupIdx = parseInt(groupIndex, 10);
    const courseIdx = parseInt(courseIndex, 10);

    const teacherCourse = courses[teacherIdx];
    const group = teacherCourse.groupedCourses[groupIdx];
    const course = group.courses[courseIdx];
    const price =
      type === 'onsite'
        ? group.onsitePrice
        : type === 'zoom'
        ? group.zoomPrice
        : group.videoPrice;

    const selectedCourse: SelectedCourse = {
      courseName: course.course_name,
      coursesId: course.course_id || `${teacherIdx}-${groupIdx}-${courseIdx}`,
      teacher: teacherCourse.teacher,
      date: course.day,
      time: course.time,
      type: type as 'onsite' | 'zoom' | 'video',
      price,
    };

    let updatedValues: SelectedCourse[] = [...currentValues];

    if (checked) {
      updatedValues = updatedValues.filter((v) => {
        return !(
          v.teacher === teacherCourse.teacher &&
          v.coursesId === selectedCourse.coursesId &&
          v.date === course.day &&
          v.time === course.time &&
          v.type !== type
        );
      });
      updatedValues.push(selectedCourse);
    } else {
      updatedValues = updatedValues.filter(
        (v) => v.type !== type || v.coursesId !== selectedCourse.coursesId,
      );
    }

    onCheckboxChange(updatedValues);
  };

  const handleSearchQuery = useCallback(() => {
    if (searchQuery) {
      const firstMatchIndex = courses?.findIndex((teacherCourse) => {
        const teacherMatches = teacherCourse.teacher
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const courseMatches = teacherCourse.groupedCourses.some((group) =>
          group.courses.some((course) =>
            course.course_name
              .toLowerCase()
              .includes(searchQuery.toLowerCase()),
          ),
        );
        return teacherMatches || courseMatches;
      });

      if (firstMatchIndex !== -1) {
        setExpandedItems([`teacher-${firstMatchIndex}`]);
      } else {
        setExpandedItems([]);
      }
    } else {
      setExpandedItems([]);
    }
  }, [searchQuery, courses]);

  useEffect(() => {
    handleSearchQuery();
  }, [handleSearchQuery]);

  return (
    <main className='mb-4'>
      <header className='text-sm text-blue-600 mb-3 flex items-center space-x-2'>
        <Calendar className='w-5 h-5 text-blue-600' />
        <span className='font-medium'>รับสมัคร:</span>
        {dateRoundLabel === 'ไม่อยู่ในช่วงเวลารับสมัคร' ? (
          <span className='text-red-600 font-semibold animate-pulse'>
            ไม่อยู่ในช่วงเวลารับสมัคร
          </span>
        ) : (
          <span className='text-blue-800 font-semibold'>{dateRoundLabel}</span>
        )}
      </header>

      {/* SEARCH BAR */}
      <section className='relative mb-2'>
        <Search className='absolute left-2 top-2.5 w-5 h-5 text-gray-400' />
        <Input
          type='text'
          placeholder='ค้นหาคอร์ส'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className='pl-8'
        />
      </section>

      {filteredCourses?.length === 0 && searchQuery && (
        <span className='text-center mt-7 text-red-500'>
          ไม่พบคอร์สที่คุณค้นหา
        </span>
      )}

      {courses?.length === 0 && (
        <span className='text-center mt-6 text-red-500'>
          ไม่มีคอร์สที่เปิดสอน ขณะนี้
        </span>
      )}

      <section>
        <Accordion
          type='multiple'
          className='w-full'
          value={expandedItems}
          onValueChange={setExpandedItems}
        >
          {filteredCourses?.map((teacherCourse) => (
            <AccordionItem
              key={teacherCourse.originalIndex}
              value={`teacher-${teacherCourse.originalIndex}`}
              className='mb-2'
            >
              <AccordionTrigger className='text-lg font-semibold text-black'>
                {teacherCourse.teacher === 'ครูฝน'
                  ? 'ครูฝน วิทยาศาสตร์'
                  : teacherCourse.teacher === 'ครูอ๊บ'
                  ? 'ครูอ๊บ ภาษาอังกฤษ'
                  : teacherCourse.teacher === 'ครูลี่'
                  ? 'ครูลี่ คณิตศาสตร์'
                  : teacherCourse.teacher}
              </AccordionTrigger>
              <AccordionContent>
                {teacherCourse.groupedCourses.map((group, groupIndex) => (
                  <CourseSelectionTable
                    key={groupIndex}
                    group={group}
                    groupIndex={groupIndex}
                    teacherCourse={teacherCourse}
                    defaultValue={defaultValue}
                    handleCheckboxChange={handleCheckboxChange}
                  />
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </main>
  );
}
