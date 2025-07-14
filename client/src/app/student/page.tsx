'use client';
import { ChevronDown, ChevronUp } from 'lucide-react';
import * as React from 'react';
import * as XLSX from 'xlsx';

import useAx from '@/hooks/use-ax';
import { toast } from '@/hooks/use-toast';

import { AlertDialogChangeStudentStatus } from '@/components/dialog/alert-dialog-change-student-status';
import Loading from '@/components/loading';
import { StudentFilter } from '@/components/student/student-filter';
import {
  StudentTable,
  StudentTableFooter,
} from '@/components/student/student-table';
import ArrowLink from '@/components/ui/links/ArrowLink';

import { getStudents } from '@/app/api/students/route';
import { updateStudentStatus } from '@/app/api/students/route';

import {
  StudentCourseType,
  StudentInfoType,
  StudentType,
} from '@/types/student-type';

// !TEST SORT
// !TEST EXPORT

// !TEST ALL DATA DISPLAY

export default function StudentPage() {
  const [sortedData, setSortedData] = React.useState<StudentType[]>([]);
  const [sortConfig, setSortConfig] = React.useState<{
    key: keyof StudentType | 'courseType';
    direction: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);

  const [studentTypeFilter, setStudentTypeFilter] =
    React.useState<string>('all');
  const [courseTypeFilter, setCourseTypeFilter] = React.useState<
    keyof typeof courseTypeMap.suffixMap | 'all'
  >('all');
  const [addressStatusFilter, setAddressStatusFilter] =
    React.useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] =
    React.useState<string>('all');
  const [studentStatusFilter, setStudentStatusFilter] =
    React.useState<string>('all');
  const [studentStatus, setStudentStatus] = React.useState<{
    [key: string]: string;
  }>({});

  const [isAlertDialogOpen, setIsAlertDialogOpen] = React.useState(false);
  const [selectedAlertStudents, setSelectedAlertStudents] = React.useState<
    string[]
  >([]);
  const isFirstLoad = React.useRef(true);
  const deferredSearch = React.useDeferredValue(searchTerm);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const {
    data: studentsData,
    isLoading,
    refetch,
  } = useAx<StudentInfoType[]>(getStudents);

  const formatAddress = (addressData: string | null | undefined): string => {
    if (!addressData) {
      return 'ยังไม่ระบุ';
    }
    if (addressData === 'รับเอง') {
      return 'รับเอง';
    }
    try {
      const parsed = JSON.parse(addressData);

      if (typeof parsed === 'object' && parsed !== null) {
        const recipient = parsed.recipient || '';
        const phone = parsed.phone || '';
        const fullAddress = parsed.fullAddress || '';
        const province = parsed.province || '';
        const postalCode = parsed.postalCode || '';

        return [recipient, phone, fullAddress, province, postalCode]
          .filter((part) => part && part.toString().trim() !== '')
          .join(' ')
          .trim();
      } else {
        return addressData;
      }
    } catch (error) {
      return addressData;
    }
  };

  const mapStudentsData = React.useMemo(() => {
    return (
      studentsData?.flatMap((student: StudentInfoType) =>
        student.courses
          ? student.courses.map((courses: StudentCourseType) => ({
              ...courses,
              isPaymentSuccess: courses.isPaymentSuccess,
              name: student.name,
              nickname: student.nickname,
              school: student.school,
              tel: student.tel,
              address: formatAddress(student.address),
              isOld: student.isOld,

              // !NULL DATA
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

    const initialStatus = data.reduce((acc, student) => {
      acc[student._id] = student.status || 'pending';
      return acc;
    }, {} as { [key: string]: string });
    setStudentStatus(initialStatus);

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
      const suffix =
        courseTypeFilter !== 'all'
          ? courseTypeMap.typeMap[
              courseTypeFilter as keyof typeof courseTypeMap.typeMap
            ]?.suffix || ''
          : '';
      data = data.filter((course) => course.course_id.slice(-1) === suffix);
    }

    if (addressStatusFilter !== 'all') {
      data = data.filter((student) => {
        const studentAddress = student.address;

        if (addressStatusFilter === 'รับเอง') {
          return studentAddress === 'รับเอง';
        }
        if (addressStatusFilter === 'มีที่อยู่') {
          return studentAddress !== 'รับเอง';
        }

        return true;
      });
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
    courseTypeFilter,
    courseTypeMap,
    studentStatusFilter,
    paymentStatusFilter,
    addressStatusFilter,
    studentsData,
  ]);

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

  const handleSort = (key: keyof StudentType | 'courseType') => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }

    const config = { key, direction };
    const sortedArray = sortData(sortedData, config);

    setSortedData(sortedArray);
    setSortConfig(config);
  };

  const handleChangeStudentStatus = async (
    newStatus: string,
    student: StudentType,
    isHandleDialogConfirm: boolean,
  ) => {
    if (!student.status) return;

    if (
      (student.status === 'pending' && newStatus === 'pending') ||
      (student.status === 'confirm' && newStatus === 'confirm') ||
      (student.status === 'reject' && newStatus === 'reject')
    )
      return;

    if (
      newStatus === 'confirm' &&
      !student.isPaymentSuccess &&
      !isHandleDialogConfirm
    ) {
      setSelectedAlertStudents((prev) => [...prev, student._id]);
      setIsAlertDialogOpen(true);
      return;
    }

    try {
      setStudentStatus((prev) => ({
        ...prev,
        [student._id]: newStatus,
      }));

      const response = await updateStudentStatus(student._id, newStatus);
      if (response) {
        refetch();
      }
    } catch (error) {
      setStudentStatus((prev) => prev);
      toast({
        title: 'เกิดข้อผิดพลาด!',
        description: (
          <span className='text-black'>
            ไม่สามารถอัปเดตสถานะ{' '}
            <span className='text-blue-500'>{student.nickname}</span> ได้
            กรุณาลองใหม่
          </span>
        ),
        variant: 'destructive',
        style: {
          color: 'red',
        },
      });
    }
  };

  const handleExportStudent = async () => {
    if (!studentsData) return;
    const filteredData = [...sortedData];

    const courseTypeFilterMap: Record<typeof courseTypeFilter, string> = {
      all: '',
      onsite: '_onsite',
      zoom: '_zoom',
      video: '_video',
    };

    const courseTypeFilterLabel = courseTypeFilterMap[courseTypeFilter];

    const studentTypeMap: Record<typeof studentTypeFilter, string> = {
      all: '',
      นักเรียนเก่า: 'เก่า',
      นักเรียนใหม่: 'ใหม่',
    };

    const studentTypeLabel = studentTypeMap[studentTypeFilter];

    const studentsToExport = filteredData.map((student) => {
      const suffix = student.course_id.slice(-1);
      const courseType =
        courseTypeMap.suffixMap[suffix]?.type || 'ไม่ทราบประเภท';

      return {
        ...(studentTypeFilter === 'all'
          ? { ประเภทนักเรียน: student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่' }
          : {}),
        ชื่อ: student.name,
        ชื่อเล่น: student.nickname,
        โรงเรียน: student.school,
        คอร์ส: student.course_name,
        ประเภทคอร์ส: courseType,
        โทรศัพท์: student.tel,
        ที่อยู่: student.address,
        สถานะชำระเงิน: student.isPaymentSuccess ? 'ชำระแล้ว' : 'ยังไม่ชำระ',
        สถานะได้เรียน:
          student.status === 'confirm'
            ? 'ยืนยันแล้ว'
            : student.status === 'pending'
            ? 'รอดำเนินการ'
            : student.status === 'reject'
            ? 'ปฏิเสธ'
            : '',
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
      `นักเรียน${studentTypeLabel}ทั้งหมด${courseTypeFilterLabel}.xlsx`,
    );

    toast({
      title: 'ส่งออกไฟล์สำเร็จ!',
      description: `ไฟล์ นักเรียน${studentTypeLabel}ทั้งหมด${courseTypeFilterLabel}.xlsx ถูกบันทึกเรียบร้อยแล้ว`,
      variant: 'default',
    });
  };

  React.useEffect(() => {
    const sortedFilteredData = sortData(filteredData, sortConfig);
    setSortedData(sortedFilteredData);
    setCurrentPage(1);
  }, [filteredData, sortConfig, sortData]);

  React.useEffect(() => {
    if (!isLoading && isFirstLoad.current) {
      isFirstLoad.current = false;
    }
  }, [isLoading]);

  if (isLoading && isFirstLoad.current) {
    return <Loading />;
  }

  if (
    !isFirstLoad.current &&
    !isLoading &&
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
    <>
      <main className='flex flex-1 flex-col gap-6 px-6 pb-10 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 min-h-screen'>
        <h1 className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-4xl font-bold text-gray-800 dark:text-white'>
          <span>
            นักเรียน
            {studentTypeFilter === 'นักเรียนเก่า' ? (
              <span className='text-green-500'>เก่า</span>
            ) : studentTypeFilter === 'นักเรียนใหม่' ? (
              <span className='text-blue-500'>ใหม่</span>
            ) : (
              ''
            )}
            ทั้งหมด
          </span>
        </h1>

        <StudentFilter
          searchTerm={deferredSearch}
          setSearchTerm={setSearchTerm}
          studentTypeFilter={studentTypeFilter}
          setStudentTypeFilter={setStudentTypeFilter}
          courseTypeFilter={courseTypeFilter}
          setCourseTypeFilter={setCourseTypeFilter}
          courseTypeMap={courseTypeMap}
          addressStatusFilter={addressStatusFilter}
          setAddressStatusFilter={setAddressStatusFilter}
          paymentStatusFilter={paymentStatusFilter}
          setPaymentStatusFilter={setPaymentStatusFilter}
          studentStatusFilter={studentStatusFilter}
          setStudentStatusFilter={setStudentStatusFilter}
          handleExportStudent={handleExportStudent}
        />

        <section className='flex flex-col rounded-xl bg-white dark:bg-gray-900 shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700'>
          <StudentTable
            studentTypeFilter={studentTypeFilter}
            handleSort={handleSort}
            getSortIcon={getSortIcon}
            currentItems={currentItems}
            studentStatus={studentStatus}
            handleChangeStudentStatus={handleChangeStudentStatus}
            sortedData={sortedData}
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
        </section>
      </main>

      {/* ALERT DIALOG */}
      {isAlertDialogOpen && (
        <AlertDialogChangeStudentStatus
          isOpen={isAlertDialogOpen}
          onClose={() => {
            setIsAlertDialogOpen(false);
            setSelectedAlertStudents([]);
          }}
          students={mapStudentsData.filter((student) =>
            selectedAlertStudents.includes(student._id),
          )}
          handleChangeStudentStatus={handleChangeStudentStatus}
        />
      )}
    </>
  );
}
