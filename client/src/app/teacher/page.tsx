'use client';
import {
  ChevronDown,
  ChevronUp,
  Download,
  GraduationCap,
  Users,
} from 'lucide-react';
import * as React from 'react';
import * as XLSX from 'xlsx';

import useAx from '@/hooks/use-ax';
import { toast } from '@/hooks/use-toast';

import Loading from '@/components/loading';
import { StudentFilter } from '@/components/teacher/student-filter';
import {
  StudentTable,
  StudentTableFooter,
} from '@/components/teacher/student-table';
import { Button } from '@/components/ui/button';
import ArrowLink from '@/components/ui/links/ArrowLink';

import { getStudents } from '@/app/api/students/route';
import { getTeacherNames } from '@/app/api/teachers/route';

import {
  StudentCourseType,
  StudentInfoType,
  StudentType,
} from '@/types/student-type';

export default function TeacherPage() {
  const [sortedData, setSortedData] = React.useState<StudentType[]>([]);
  const [sortConfig, setSortConfig] = React.useState<{
    key: keyof StudentType | 'courseType';
    direction: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);

  const [teacherFilter, setTeacherFilter] = React.useState<string>('all');
  const [courseTypeFilter, setCourseTypeFilter] = React.useState<
    keyof typeof courseTypeMap.suffixMap | 'all'
  >('all');
  const [studentStatusFilter, setStudentStatusFilter] =
    React.useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] =
    React.useState<string>('all');
  const deferredSearch = React.useDeferredValue(searchTerm);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const { data: teachers, isLoading: isLoadingTeachers } =
    useAx<string[]>(getTeacherNames);
  const { data: studentsData, isLoading: isLoadingStudents } =
    useAx<StudentInfoType[]>(getStudents);

  const mapStudentsData = React.useMemo(() => {
    return (
      studentsData?.flatMap((student: StudentInfoType) =>
        student.courses
          ? student.courses.map((courses: StudentCourseType) => ({
              ...courses,
              //teacher
              name: student.name,
              nickname: student.nickname,
              school: student.school,
              isOld: student.isOld,
              //course_name
              //course_id
              isPaymentSuccess: courses.isPaymentSuccess,
              //discount
              //priceBeforeDiscount
              //priceAfterDiscount

              // !NULL DATA
              tel: '',
              address: '',
              user: '',
            }))
          : [],
      ) ?? []
    );
  }, [studentsData]);

  const courseTypeMap = React.useMemo(() => {
    const typeMap = {
      video: { suffix: 'V', priority: 1 },
      zoom: { suffix: 'Z', priority: 2 },
      onsite: { suffix: 'S', priority: 3 },
    };

    const suffixMap = Object.entries(typeMap).reduce(
      (acc, [type, { suffix, priority }]) => {
        acc[suffix] = { type, priority };
        return acc;
      },
      {} as Record<string, { type: string; priority: number }>,
    );

    return { typeMap, suffixMap };
  }, []);

  const filteredData = React.useMemo(() => {
    if (!studentsData) return [];

    let data = [...mapStudentsData];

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

    if (teacherFilter !== 'all') {
      data = data.filter((course) => course.teacher === teacherFilter);
    }

    if (courseTypeFilter !== 'all') {
      const suffix =
        courseTypeFilter !== 'all'
          ? courseTypeMap.typeMap[
              courseTypeFilter as keyof typeof courseTypeMap.typeMap
            ]?.suffix || ''
          : '';
      data = data.filter((course) => course.course_id.slice(-1) === suffix);
    }

    if (studentStatusFilter !== 'all') {
      data = data.filter((student) => student.status === studentStatusFilter);
    }

    if (paymentStatusFilter !== 'all') {
      data = data.filter((student) => {
        const paymentStatus = student.isPaymentSuccess
          ? 'payment'
          : 'non-payment';
        return paymentStatus === paymentStatusFilter;
      });
    }

    return data;
  }, [
    mapStudentsData,
    deferredSearch,
    teacherFilter,
    courseTypeFilter,
    courseTypeMap,
    studentStatusFilter,
    paymentStatusFilter,
    studentsData,
  ]);

  const { totalPriceBeforeDiscount, totalPriceAfterDiscount } =
    React.useMemo(() => {
      const result = filteredData.reduce(
        (acc, course) => {
          acc.totalPriceBeforeDiscount += course.priceBeforeDiscount || 0;
          acc.totalPriceAfterDiscount += course.priceAfterDiscount || 0;
          return acc;
        },
        {
          totalPriceBeforeDiscount: 0,
          totalPriceAfterDiscount: 0,
        },
      );
      return result;
    }, [filteredData]);

  const sortData = React.useCallback(
    (
      data: StudentType[],
      config: {
        key: keyof StudentType | 'courseType';
        direction: string;
      } | null,
    ): StudentType[] => {
      if (!config) return data;

      return [...data].sort((a, b) => {
        const direction = config.direction;

        if (config.key === 'courseType') {
          const getPriority = (student: StudentType): number => {
            const suffix = student.course_id.slice(-1);
            return courseTypeMap.suffixMap[suffix]?.priority ?? 99;
          };

          const aPriority = getPriority(a);
          const bPriority = getPriority(b);

          return direction === 'ascending'
            ? aPriority - bPriority
            : bPriority - aPriority;
        }

        const aValue = a[config.key];
        const bValue = b[config.key];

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
    [courseTypeMap],
  );

  const getSortIcon = (key: keyof StudentType | 'courseType') => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? (
      <ChevronUp className='inline-block ml-1 h-4 w-4' />
    ) : (
      <ChevronDown className='inline-block ml-1 h-4 w-4' />
    );
  };

  const handleSort = (key: keyof StudentType) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }

    const config = { key, direction };
    const sortedArray = sortData(sortedData, config);

    setSortedData(sortedArray);
    setSortConfig(config);
  };

  const handleExportStudent = async () => {
    if (!studentsData) return;
    const filteredData = [...sortedData];

    const teacherLabel = teacherFilter === 'all' ? '' : `_${teacherFilter}`;

    const courseTypeFilterMap: Record<typeof courseTypeFilter, string> = {
      all: '',
      onsite: '_onsite',
      zoom: '_zoom',
      video: '_video',
    };

    const courseTypeFilterLabel = courseTypeFilterMap[courseTypeFilter];

    const studentsToExport = filteredData.map((student) => {
      const suffix = student.course_id.slice(-1);
      const courseType =
        courseTypeMap.suffixMap[suffix]?.type || 'ไม่ทราบประเภท';

      return {
        ...(teacherFilter === 'all' ? { อาจารย์: student.teacher } : {}),
        ชื่อ: student.name,
        ชื่อเล่น: student.nickname,
        โรงเรียน: student.school,
        คอร์ส: student.course_name,
        ประเภท: courseType,
        สถานะได้เรียน:
          student.status === 'confirm'
            ? 'ยืนยันแล้ว'
            : student.status === 'pending'
            ? 'รอดำเนินการ'
            : student.status === 'reject'
            ? 'ปฏิเสธ'
            : '',
        สถานะชำระเงิน: student.isPaymentSuccess ? 'ชำระแล้ว' : 'ยังไม่ชำระ',
        'ส่วนลด (%)':
          student.discount && student.discount > 0
            ? student.discount + '%'
            : '-',
        ราคาก่อนลด: student.priceBeforeDiscount,
        ราคาหลังลด: student.priceAfterDiscount,
      };
    });

    if (studentsToExport.length === 0) {
      toast({
        title: 'ไม่มีข้อมูลที่สามารถส่งออกได้',
        variant: 'destructive',
      });
      return;
    }

    const sheet = XLSX.utils.json_to_sheet(studentsToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Students');
    XLSX.writeFile(
      workbook,
      `ค่าใช้จ่ายนักเรียนทั้งหมด${teacherLabel}${courseTypeFilterLabel}.xlsx`,
    );

    toast({
      title: 'ส่งออกไฟล์สำเร็จ!',
      description: `ไฟล์ ค่าใช้จ่ายนักเรียนทั้งหมด${teacherLabel}${courseTypeFilterLabel}.xlsx ถูกบันทึกเรียบร้อยแล้ว`,
      variant: 'default',
    });
  };

  React.useEffect(() => {
    const sortedFilteredData = sortData(filteredData, sortConfig);
    setSortedData(sortedFilteredData);
    setCurrentPage(1);
  }, [filteredData, sortConfig, sortData]);

  if (isLoadingTeachers || isLoadingStudents) {
    return <Loading />;
  }

  if (
    !isLoadingTeachers &&
    !isLoadingStudents &&
    (!studentsData || studentsData.length === 0)
  ) {
    return (
      <main className='flex min-h-screen flex-col items-center justify-center text-center'>
        <h1 className='text-center text-4xl text-red-500'>
          ยังไม่มีนักเรียนในขณะนี้
        </h1>
        <ArrowLink direction='left' className='mt-6' href='/course'>
          กลับไปที่หน้าหลัก
        </ArrowLink>
      </main>
    );
  }

  return (
    <main className='flex flex-1 flex-col gap-6 px-6 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 min-h-screen pb-10'>
      <h1 className='items-start sm:items-center justify-between gap-4 text-4xl font-bold text-gray-800 dark:text-white'>
        ค่าใช้จ่ายของนักเรียนทั้งหมด
      </h1>

      <StudentFilter
        searchTerm={deferredSearch}
        setSearchTerm={setSearchTerm}
        teacherFilter={teacherFilter}
        setTeacherFilter={setTeacherFilter}
        teachers={teachers}
        courseTypeMap={courseTypeMap}
        courseTypeFilter={courseTypeFilter}
        setCourseTypeFilter={setCourseTypeFilter}
        studentStatusFilter={studentStatusFilter}
        setStudentStatusFilter={setStudentStatusFilter}
        paymentStatusFilter={paymentStatusFilter}
        setPaymentStatusFilter={setPaymentStatusFilter}
      />

      <article className='flex flex-col rounded-xl bg-white dark:bg-gray-900 shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700'>
        <section className='flex items-center justify-between p-4 dark:border-gray-700 bg-primary-blue-400 dark:bg-gray-800'>
          <span className='flex items-center gap-2 font-bold text-xl text-white'>
            {teacherFilter === 'all' ? (
              <Users className='h-6 w-6' />
            ) : (
              <GraduationCap className='h-6 w-6' />
            )}
            <span>
              นักเรียนทั้งหมด{teacherFilter !== 'all' && `ของ ${teacherFilter}`}
            </span>
          </span>

          {/* EXPORT */}
          <Button
            onClick={handleExportStudent}
            className='w-40 bg-white hover:bg-gray-100 text-blue-600 font-bold px-6 py-2 rounded-lg shadow-md transition-colors'
          >
            <Download className='h-4 w-4' />
            Export
          </Button>
        </section>

        <StudentTable
          teacherFilter={teacherFilter}
          handleSort={handleSort}
          getSortIcon={getSortIcon}
          currentItems={currentItems}
          totalPriceBeforeDiscount={totalPriceBeforeDiscount}
          totalPriceAfterDiscount={totalPriceAfterDiscount}
        />

        {sortedData.length > 0 && (
          <StudentTableFooter
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </article>
    </main>
  );
}
