'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import * as XLSX from 'xlsx';

import logger from '@/lib/logger';
import useAx from '@/hooks/use-ax';
import { toast } from '@/hooks/use-toast';

import { CourseDetail } from '@/components/course/[id]/course-detail';
import { StudentFilter } from '@/components/course/[id]/student-filter';
import { StudentTable } from '@/components/course/[id]/student-table';
import { AlertDialogChangeStudentStatus } from '@/components/dialog/alert-dialog-change-student-status';
import { DialogListComfirmedStudents } from '@/components/dialog/dialog-list-comfirmed-students';
import Loading from '@/components/loading';
import ArrowLink from '@/components/ui/links/ArrowLink';

import { getCourseById, updateStudentCount } from '@/app/api/courses/route';
import { updateStudentStatus } from '@/app/api/students/route';

import { CourseType } from '@/types/course-type';
import { StudentType } from '@/types/student-type';

export default function CourseDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get('type');
  const [studentCount, setStudentCount] = React.useState<number>(0);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = React.useState(false);
  const [showStudentType, setShowStudentType] = React.useState(true);
  const [studentStatusFilter, setStudentStatusFilter] =
    React.useState<string>('all');
  const [isConfirmedStudentsDialogOpen, setIsConfirmedStudentsDialogOpen] =
    React.useState(false);
  const [course, setCourse] = React.useState<CourseType | null>(null);
  const [selectedAlertStudents, setSelectedAlertStudents] = React.useState<
    string[]
  >([]);
  const [courseType, setCourseType] = React.useState<
    'onsiteStudents' | 'zoomStudents' | 'videoStudents'
  >(() => {
    if (typeParam === 'S') return 'onsiteStudents';
    if (typeParam === 'Z') return 'zoomStudents';
    if (typeParam === 'V') return 'videoStudents';
    return 'onsiteStudents';
  });
  const isFirstLoad = React.useRef(true);

  const fetchCourse = React.useCallback(
    () => getCourseById(params.id),
    [params.id],
  );

  const {
    data: courseData,
    refetch: refetchCourse,
    isLoading: isLoadingCourse,
  } = useAx<CourseType>(fetchCourse);

  const TypeParamToCourseType = React.useMemo(
    () => ({
      S: 'onsiteStudents',
      Z: 'zoomStudents',
      V: 'videoStudents',
    }),
    [],
  );

  const enrolledStudents: StudentType[] = React.useMemo(() => {
    if (!course) return [];
    const students = course[courseType];
    if (!students || !Array.isArray(students)) return [];

    const studentsArray = students as unknown[];
    if (
      !studentsArray.every((item) => typeof item === 'object' && item !== null)
    )
      return [];

    return studentsArray as StudentType[];
  }, [course, courseType]);

  const filteredStudents = enrolledStudents.filter((student) => {
    if (studentStatusFilter === 'all') return true;

    if (studentStatusFilter === 'confirm') {
      return student.status === 'confirm';
    }

    if (studentStatusFilter === 'pending') {
      return student.status === 'pending';
    }

    if (studentStatusFilter === 'reject') {
      return student.status === 'reject';
    }

    return true;
  });

  const confirmedStudents = enrolledStudents.filter(
    (student) => student.status === 'confirm',
  );

  const pendingAndConfirmedStudents = enrolledStudents.filter(
    (student) => student.status === 'confirm' || student.status === 'pending',
  );

  const getMaxStudentsForCurrentType = React.useCallback((): number => {
    if (!course) return 0;
    const map: Record<typeof courseType, number | undefined> = {
      onsiteStudents: course.numOnsiteStudents,
      zoomStudents: course.numZoomStudents,
      videoStudents: course.numVideoStudents,
    };
    return map[courseType] ?? 0;
  }, [course, courseType]);

  const handleChangeStudentStatus = async (
    newStatus: string,
    student: StudentType,
    isHandleDialogConfirm: boolean,
    isBulk = false,
  ) => {
    if (!course) return;

    if (
      (student.status === 'pending' && newStatus === 'pending') ||
      (student.status === 'confirm' && newStatus === 'confirm') ||
      (student.status === 'reject' && newStatus === 'reject')
    )
      return;

    if (newStatus === 'confirm' && student.status === 'reject' && isBulk) {
      return;
    }

    if (
      newStatus === 'confirm' &&
      !student.isPaymentSuccess &&
      !isHandleDialogConfirm
    ) {
      setSelectedAlertStudents((prev) => [...prev, student._id]);
      setIsAlertDialogOpen(true);
      return;
    }

    const previousCourse = { ...course };

    try {
      setCourse((prev) => {
        if (!prev) return null;

        const currentStudents = prev[courseType];
        if (!currentStudents || !Array.isArray(currentStudents)) {
          return { ...prev, [courseType]: [] };
        }

        const updatedStudents = currentStudents.map((s) => {
          if (typeof s === 'object' && s !== null && '_id' in s) {
            return s._id === student._id ? { ...s, status: newStatus } : s;
          }
          return s;
        });

        return {
          ...prev,
          [courseType]: updatedStudents,
        };
      });

      const response = await updateStudentStatus(student._id, newStatus);
      if (response) {
        refetchCourse();
      }
    } catch (error) {
      setCourse(previousCourse);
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

  const handleBulkConfirm = async () => {
    if (!course) return;

    await Promise.all(
      filteredStudents.map((student) =>
        handleChangeStudentStatus('confirm', student, false, true),
      ),
    );
  };

  const handleChangeCourseType = (
    type: 'onsiteStudents' | 'zoomStudents' | 'videoStudents',
  ) => {
    setCourseType(type);

    const typeParamMap = {
      onsiteStudents: 'S',
      zoomStudents: 'Z',
      videoStudents: 'V',
    };

    const newUrl = `${pathname}?type=${typeParamMap[type]}`;
    router.push(newUrl, { scroll: false });
  };

  const handleUpdateStudentCount = async (newCount: number) => {
    if (!course) return;

    let numOnsiteStudents = null;
    let numZoomStudents = null;
    let numVideoStudents = null;

    if (courseType === 'onsiteStudents') {
      numOnsiteStudents = newCount;
    } else if (courseType === 'zoomStudents') {
      numZoomStudents = newCount;
    } else if (courseType === 'videoStudents') {
      numVideoStudents = newCount;
    }

    try {
      const response = await updateStudentCount(
        course.course_id,
        numOnsiteStudents,
        numZoomStudents,
        numVideoStudents,
      );
      if (response) {
        refetchCourse();
      }
    } catch (error) {
      logger({ object: error }, '[CourseDetailPage] handleUpdateStudentCount');
    }
  };

  const handleExportStudent = async () => {
    if (!course) return;

    const courseTypeMap: Record<typeof courseType, string> = {
      onsiteStudents: '_onsite',
      zoomStudents: '_zoom',
      videoStudents: '_video',
    };

    const courseTypeLabel = courseTypeMap[courseType];

    const studentTypeMap = {
      false: '',
      true: '_(แสดงประเภทนักเรียน)',
    } as const;

    const studentTypeLabel =
      studentTypeMap[showStudentType.toString() as 'true' | 'false'];

    const studentsToExport = filteredStudents.map((student) => ({
      ...(showStudentType
        ? { ประเภท: student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่' }
        : {}),
      ชื่อ: student.name,
      ชื่อเล่น: student.nickname,
      โรงเรียน: student.school,
      โทรศัพท์: student.tel,
      ส่วนลด: student.discount,
      ราคา: student.priceAfterDiscount,
      สถานะชำระเงิน: student.isPaymentSuccess ? 'ชำระแล้ว' : 'ยังไม่ชำระ',
      สถานะได้เรียน:
        student.status === 'confirm'
          ? 'ยืนยันแล้ว'
          : student.status === 'pending'
          ? 'รอดำเนินการ'
          : student.status === 'reject'
          ? 'ปฏิเสธ'
          : '',
    }));

    if (studentsToExport.length === 0) {
      toast({
        title: 'ไม่มีข้อมูลที่สามารถส่งออกได้',
        variant: 'destructive',
      });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(studentsToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(
      workbook,
      `นักเรียนคอร์ส${
        '_' + course.course_id
      }${courseTypeLabel}${studentTypeLabel}.xlsx`,
    );

    toast({
      title: 'ส่งออกไฟล์สำเร็จ!',
      description: `ไฟล์ นักเรียนคอร์ส${
        '_' + course.course_id
      }${courseTypeLabel}${studentTypeLabel}.xlsx ถูกบันทึกเรียบร้อยแล้ว`,
      variant: 'default',
    });
  };

  React.useEffect(() => {
    const initialCount = getMaxStudentsForCurrentType();
    setStudentCount(initialCount);
  }, [getMaxStudentsForCurrentType]);

  React.useEffect(() => {
    if (!course) return;

    const resolvedType =
      TypeParamToCourseType[typeParam as keyof typeof TypeParamToCourseType];

    if (resolvedType) {
      setCourseType(
        resolvedType as 'onsiteStudents' | 'zoomStudents' | 'videoStudents',
      );
    } else {
      if (course.isOnsite) setCourseType('onsiteStudents');
      else if (course.isZoom) setCourseType('zoomStudents');
      else if (course.isVideo) setCourseType('videoStudents');
    }
  }, [course, typeParam, TypeParamToCourseType]);

  React.useEffect(() => {
    if (courseData) {
      setCourse(courseData);
    }
  }, [courseData]);

  React.useEffect(() => {
    if (!isLoadingCourse && isFirstLoad.current) {
      isFirstLoad.current = false;
    }
  }, [isLoadingCourse]);

  if (isLoadingCourse && isFirstLoad.current) {
    return <Loading />;
  }

  if (!isFirstLoad.current && !isLoadingCourse && !courseData) {
    return (
      <main className='flex min-h-screen flex-col items-center justify-center text-center'>
        <h1 className='text-center text-4xl text-red-500'>Course not found</h1>
        <ArrowLink direction='left' className='mt-6' href='/course'>
          Back to Course
        </ArrowLink>
      </main>
    );
  }

  return (
    <>
      <main className='flex flex-1 flex-col gap-6 p-6 pt-4 dark:bg-gray-900 min-h-screen'>
        <h1 className='ml-2 text-3xl font-bold text-gray-800 dark:text-gray-100'>
          {course?.course_name || 'ไม่พบข้อมูล'}
        </h1>

        <CourseDetail
          course={course}
          courseType={courseType}
          getMaxStudentsForCurrentType={getMaxStudentsForCurrentType}
          setIsConfirmedStudentsDialogOpen={setIsConfirmedStudentsDialogOpen}
          handleChangeCourseType={handleChangeCourseType}
          pendingAndConfirmedStudents={pendingAndConfirmedStudents}
          confirmedStudents={confirmedStudents}
          enrolledStudents={enrolledStudents}
          studentCount={studentCount}
          setStudentCount={setStudentCount}
          handleUpdateStudentCount={handleUpdateStudentCount}
        />

        <StudentFilter
          studentStatusFilter={studentStatusFilter}
          setStudentStatusFilter={setStudentStatusFilter}
          showStudentType={showStudentType}
          setShowStudentType={setShowStudentType}
          handleExportStudent={handleExportStudent}
        />

        <StudentTable
          showStudentType={showStudentType}
          filteredStudents={filteredStudents}
          handleChangeStudentStatus={handleChangeStudentStatus}
          refetchCourse={refetchCourse}
          enrolledStudents={enrolledStudents}
          handleBulkConfirm={handleBulkConfirm}
        />

        <span className='block text-sm text-gray-500 dark:text-gray-400 text-right'>
          หมายเหตุ: รายชื่อผู้ลงทะเบียน เรียงลำดับตามช่วงเวลาการสมัครเรียน
        </span>
      </main>

      {/* DIALOG & ALERT DIALOG */}
      {isConfirmedStudentsDialogOpen && (
        <DialogListComfirmedStudents
          isOpen={isConfirmedStudentsDialogOpen}
          onClose={() => {
            setIsConfirmedStudentsDialogOpen(false);
          }}
          students={confirmedStudents}
        />
      )}

      {isAlertDialogOpen && (
        <AlertDialogChangeStudentStatus
          isOpen={isAlertDialogOpen}
          onClose={() => {
            setIsAlertDialogOpen(false);
            setSelectedAlertStudents([]);
          }}
          students={enrolledStudents.filter((student) =>
            selectedAlertStudents.includes(student._id),
          )}
          handleChangeStudentStatus={handleChangeStudentStatus}
        />
      )}
    </>
  );
}
