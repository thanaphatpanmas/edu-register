'use client';
import { ChevronDown, ChevronUp } from 'lucide-react';
import * as React from 'react';
import * as XLSX from 'xlsx';

import useAx from '@/hooks/use-ax';
import { toast } from '@/hooks/use-toast';

import {
  CourseTeacherFilter,
  CourseTypeFilter,
} from '@/components/course/course-filter';
import {
  CourseTable,
  CourseTableFooter,
} from '@/components/course/course-table';
import Loading from '@/components/loading';
import ArrowLink from '@/components/ui/links/ArrowLink';

import { getCourses } from '@/app/api/courses/route';
import { getTeacherNames } from '@/app/api/teachers/route';

import { CourseType } from '@/types/course-type';

export default function CoursePage() {
  const [sortedData, setSortedData] = React.useState<CourseType[]>([]);
  const [sortConfig, setSortConfig] = React.useState<{
    key: keyof CourseType | 'studentCount';
    direction: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = React.useState<number>(10);

  const [teacherFilter, setTeacherFilter] = React.useState<string>('all');
  const [courseTypeFilter, setCourseTypeFilter] = React.useState<
    'all' | 'onsite' | 'zoom' | 'video'
  >('all');
  const deferredSearch = React.useDeferredValue(searchTerm);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const { data: teachers, isLoading: isLoadingTeachers } =
    useAx<string[]>(getTeacherNames);
  const { data: courses, isLoading: isLoadingCourses } =
    useAx<CourseType[]>(getCourses);

  const dayOrder = React.useMemo(
    () =>
      ({
        จันทร์: 1,
        อังคาร: 2,
        พุธ: 3,
        พฤหัสบดี: 4,
        พฤหัส: 4,
        ศุกร์: 5,
        เสาร์: 6,
        อาทิตย์: 7,
      } as Record<string, number>),
    [],
  );

  const filteredData = React.useMemo(() => {
    if (!courses) return [];

    let data = [...courses];

    if (deferredSearch) {
      data = data.filter((student) =>
        Object.values(student).some(
          (value) =>
            value !== null &&
            value !== undefined &&
            value
              .toString()
              .toLowerCase()
              .includes(deferredSearch.toLowerCase()),
        ),
      );
    }

    if (courseTypeFilter !== 'all') {
      data = data.filter((course) => {
        if (courseTypeFilter === 'onsite') return course.isOnsite;
        if (courseTypeFilter === 'zoom') return course.isZoom;
        if (courseTypeFilter === 'video') return course.isVideo;
        return true;
      });
    }

    if (teacherFilter !== 'all') {
      data = data.filter((course) => course.teacher === teacherFilter);
    }

    return data;
  }, [courseTypeFilter, courses, deferredSearch, teacherFilter]);

  const countStudents = React.useCallback(
    (course: CourseType, type: typeof courseTypeFilter): number => {
      switch (type) {
        case 'onsite':
          return course.onsiteStudents?.length ?? 0;
        case 'zoom':
          return course.zoomStudents?.length ?? 0;
        case 'video':
          return course.videoStudents?.length ?? 0;
        case 'all':
        default:
          return (
            (course.onsiteStudents?.length ?? 0) +
            (course.zoomStudents?.length ?? 0) +
            (course.videoStudents?.length ?? 0)
          );
      }
    },
    [],
  );

  const sortData = React.useCallback(
    (
      data: CourseType[],
      config: {
        key: keyof CourseType | 'studentCount';
        direction: string;
      } | null,
    ): CourseType[] => {
      if (!config) return data;

      return [...data].sort((a, b) => {
        const direction = config.direction;
        let aValue: string | number | boolean = '';
        let bValue: string | number | boolean = '';

        if (config.key === 'studentCount') {
          aValue = countStudents(a, courseTypeFilter);
          bValue = countStudents(b, courseTypeFilter);
        } else if (config.key === 'day') {
          const normalizeDay = (day: string) => day.trim();

          aValue = dayOrder[normalizeDay(a.day)] ?? 99;
          bValue = dayOrder[normalizeDay(b.day)] ?? 99;
        } else {
          aValue =
            typeof a[config.key] === 'string' ||
            typeof a[config.key] === 'number'
              ? (a[config.key] as string | number)
              : '';
          bValue =
            typeof b[config.key] === 'string' ||
            typeof b[config.key] === 'number'
              ? (b[config.key] as string | number)
              : '';
        }

        if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
          return direction === 'ascending'
            ? Number(aValue) - Number(bValue)
            : Number(bValue) - Number(aValue);
        }

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return direction === 'ascending'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return direction === 'ascending' ? aValue - bValue : bValue - aValue;
        }

        return 0;
      });
    },
    [courseTypeFilter, dayOrder, countStudents],
  );

  const getSortIcon = (key: keyof CourseType | 'studentCount') => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? (
      <ChevronUp className='inline-block ml-1 h-4 w-4' />
    ) : (
      <ChevronDown className='inline-block ml-1 h-4 w-4' />
    );
  };

  const handleSort = (key: keyof CourseType | 'studentCount') => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }

    const config = { key, direction };
    const sortedArray = sortData(sortedData, config);

    setSortedData(sortedArray);
    setSortConfig(config);
  };

  const handleExportCourses = async () => {
    if (!courses || !teachers) return;
    const filteredData = [...sortedData];

    const courseTypeMap: Record<typeof courseTypeFilter, string> = {
      all: '',
      onsite: '_onsite',
      zoom: '_zoom',
      video: '_video',
    };

    const courseTypeLabel = courseTypeMap[courseTypeFilter];

    const teacherLabel = teacherFilter === 'all' ? '' : `_${teacherFilter}`;

    const coursesToExport = filteredData.map((course) => {
      const studentCount = (() => {
        switch (courseTypeFilter) {
          case 'all':
            return (
              (course.onsiteStudents?.length || 0) +
              (course.zoomStudents?.length || 0) +
              (course.videoStudents?.length || 0)
            );
          case 'onsite':
            return course.onsiteStudents?.length || 0;
          case 'zoom':
            return course.zoomStudents?.length || 0;
          case 'video':
            return course.videoStudents?.length || 0;
          default:
            return 0;
        }
      })();

      return {
        คอร์ส: course.course_name,
        รหัสวิชา: course.course_id,
        วันที่เรียน: course.day,
        เวลาเรียน: course.time,
        ...(courseTypeFilter === 'all' && { จำนวนนักเรียน: studentCount }),
        ...(courseTypeFilter === 'onsite' && {
          จำนวนนักเรียน_onsite: studentCount,
        }),
        ...(courseTypeFilter === 'zoom' && {
          จำนวนนักเรียน_zoom: studentCount,
        }),
        ...(courseTypeFilter === 'video' && {
          จำนวนนักเรียน_video: studentCount,
        }),
        ...(teacherFilter === 'all' ? { อาจารย์: course.teacher } : {}),
      };
    });

    if (coursesToExport.length === 0) {
      toast({
        title: 'ไม่มีข้อมูลที่สามารถส่งออกได้',
        variant: 'destructive',
      });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(coursesToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Courses');
    XLSX.writeFile(
      workbook,
      `คอร์สทั้งหมด${courseTypeLabel}${teacherLabel}.xlsx`,
    );

    toast({
      title: 'ส่งออกไฟล์สำเร็จ!',
      description: `ไฟล์ คอร์สทั้งหมด${courseTypeLabel}${teacherLabel}.xlsx ถูกบันทึกเรียบร้อยแล้ว`,
      variant: 'default',
    });
  };

  React.useEffect(() => {
    if (sortConfig) {
      const sortedFilteredData = sortData(filteredData, sortConfig);
      setSortedData(sortedFilteredData);
    } else {
      setSortedData(filteredData);
    }
    setCurrentPage(1);
  }, [filteredData, sortConfig, sortData]);

  if (isLoadingTeachers || isLoadingCourses) {
    return <Loading />;
  }

  if (!courses || courses.length === 0) {
    return (
      <main className='flex min-h-screen flex-col items-center justify-center text-center '>
        <h1 className='text-3xl text-red-500 font-bold mb-4'>
          ไม่พบข้อมูลคอร์สเรียน
        </h1>
        <p className='text-lg text-gray-600 dark:text-gray-300 max-w-md mb-6'>
          ยังไม่มีคอร์สเรียนในระบบ กรุณาเพิ่มคอร์สเรียนในหน้านำเข้า
        </p>
        <ArrowLink direction='left' href='/import'>
          ไปที่หน้านำเข้า
        </ArrowLink>
      </main>
    );
  }

  return (
    <main className='flex flex-1 flex-col gap-6 px-6 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 min-h-screen pb-10'>
      <h1 className='items-start sm:items-center justify-between gap-4 text-4xl font-bold text-gray-800 dark:text-white'>
        การจัดการคอร์ส
      </h1>
      <CourseTeacherFilter
        searchTerm={deferredSearch}
        setSearchTerm={setSearchTerm}
        teacherFilter={teacherFilter}
        setTeacherFilter={setTeacherFilter}
        teachers={teachers}
      />

      <section className='flex flex-col rounded-xl bg-white dark:bg-gray-900 shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700'>
        <CourseTypeFilter
          teacherFilter={teacherFilter}
          courseTypeFilter={courseTypeFilter}
          setCourseTypeFilter={setCourseTypeFilter}
          handleExportCourses={handleExportCourses}
          courses={courses}
        />

        <CourseTable
          handleSort={handleSort}
          getSortIcon={getSortIcon}
          courseTypeFilter={courseTypeFilter}
          teacherFilter={teacherFilter}
          currentItems={currentItems}
        />

        {sortedData.length > 0 && (
          <CourseTableFooter
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </section>
    </main>
  );
}
