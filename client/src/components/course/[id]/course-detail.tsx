import {
  BookType,
  CalendarCheck,
  CircleAlert,
  CircleDollarSign,
  Clock,
  GraduationCap,
  Star,
  UsersRound,
} from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { CourseType } from '@/types/course-type';
import { StudentType } from '@/types/student-type';

interface CourseDetailProps {
  course: CourseType | null;
  courseType: string;
  getMaxStudentsForCurrentType: () => number;
  setIsConfirmedStudentsDialogOpen: Dispatch<SetStateAction<boolean>>;
  handleChangeCourseType: (
    value: 'onsiteStudents' | 'zoomStudents' | 'videoStudents',
  ) => void;
  pendingAndConfirmedStudents: StudentType[];
  confirmedStudents: StudentType[];
  enrolledStudents: StudentType[];
  studentCount: number;
  setStudentCount: Dispatch<SetStateAction<number>>;
  handleUpdateStudentCount: (count: number) => Promise<void>;
}

export function CourseDetail({
  course,
  courseType,
  pendingAndConfirmedStudents,
  getMaxStudentsForCurrentType,
  setIsConfirmedStudentsDialogOpen,
  confirmedStudents,
  handleChangeCourseType,
  enrolledStudents,
  studentCount,
  setStudentCount,
  handleUpdateStudentCount,
}: CourseDetailProps) {
  return (
    <>
      <section className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        {/* COURSE ID */}
        <article className='flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 duration-300 border from-blue-500 to-blue-600 text-white shadow-md transition-all'>
          <Star className='w-5 h-5' />
          <div>
            <p className='font-semibold'>รหัสวิชา</p>
            <span className='font-normal'>
              {course?.course_id || 'ไม่พบข้อมูล'}
            </span>
          </div>
        </article>

        {/* DAY */}
        <article className='flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 duration-300 border from-green-500 to-green-600 text-white shadow-md transition-all'>
          <CalendarCheck className='w-5 h-5' />
          <div>
            <p className='font-semibold'>วันที่เรียน</p>
            <span className='font-normal'>{course?.day || 'ไม่พบข้อมูล'}</span>
          </div>
        </article>

        {/* TIME */}
        <article className='flex items-center gap-3 p-4 rounded-xl dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 duration-300 border bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md transition-all'>
          <Clock className='w-5 h-5' />
          <div>
            <p className='font-semibold'>เวลา</p>
            <span className='font-normal'>{course?.time || 'ไม่พบข้อมูล'}</span>
          </div>
        </article>

        {/* COURSE PRICE */}
        <article className='flex items-center gap-3 p-4 dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 duration-300 border rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-md transition-all'>
          <CircleDollarSign className='w-5 h-5' />
          <div>
            <p className='font-semibold'>ราคาคอร์ส</p>
            <span className='font-normal'>
              {courseType === 'onsiteStudents'
                ? course?.onsitePrice || 'ไม่พบข้อมูล'
                : courseType === 'zoomStudents'
                ? course?.zoomPrice || 'ไม่พบข้อมูล'
                : course?.videoPrice || 'ไม่พบข้อมูล'}
            </span>
          </div>
        </article>
      </section>

      <section className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        {/* NUMBER OF REGISTER*/}
        <article className='flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 duration-300 border dark:border-gray-700 from-indigo-500 to-indigo-600 text-white shadow-md transition-all'>
          <UsersRound className='size-5 shrink-0' />
          <div className='flex flex-col'>
            <span className='font-semibold text-nowrap'>
              จำนวนผู้ลงทะเบียน{' '}
              <span className='ml-1 font-normal'>
                {pendingAndConfirmedStudents.length}/
                {getMaxStudentsForCurrentType()}
              </span>
            </span>

            <div className='flex items-center gap-2 mt-2'>
              <Button
                onClick={() => setStudentCount((prev) => Math.max(prev - 1, 0))}
                className='w-8 h-8 flex items-center justify-center bg-white/10 rounded-full hover:bg-white/20 transition'
              >
                <span className='text-lg'>-</span>
              </Button>

              <span className='w-10 text-center font-semibold'>
                {studentCount}
              </span>

              <Button
                onClick={() => setStudentCount((prev) => prev + 1)}
                className='w-8 h-8 flex items-center justify-center bg-white/10 rounded-full hover:bg-white/20 transition'
              >
                <span className='text-lg'>+</span>
              </Button>

              {studentCount !== getMaxStudentsForCurrentType() && (
                <Button
                  onClick={() => handleUpdateStudentCount(studentCount)}
                  className='size-fit flex items-center justify-center bg-white/10 hover:bg-white/20 transition'
                >
                  ยืนยัน
                </Button>
              )}
            </div>
          </div>
        </article>

        {/* NUMBER OF CONFIRMED STUDENTS */}
        <article
          className='flex items-center gap-3 p-4 rounded-xl dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 bg-gradient-to-r duration-300 border from-teal-500 to-teal-600 text-white shadow-md transition-all hover:scale-105 hover:-translate-y-1 cursor-pointer'
          onClick={() => setIsConfirmedStudentsDialogOpen(true)}
        >
          <UsersRound className='size-5' />
          <div>
            <span className='font-semibold'>
              จำนวนผู้ได้เรียน{' '}
              <span className='ml-1 font-normal'>
                {confirmedStudents.length}
              </span>
            </span>
            <br />
            <span className='text-xs text-gray-200 mt-1 inline-block'>
              (แสดงรายละเอียด)
            </span>
          </div>
        </article>

        {/* TEACHER */}
        <article className='flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 duration-300 border dark:border-gray-700 from-pink-500 to-pink-600 text-white shadow-md transition-all'>
          <GraduationCap className='w-5 h-5' />
          <div>
            <p className='font-semibold'>ผู้สอน</p>
            <span className='font-normal'>
              {course?.teacher || 'ไม่พบข้อมูล'}
            </span>
          </div>
        </article>

        {/* COURSE TYPE */}
        <article className='p-4 md:p-6 rounded-xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 shadow-lg transition-all duration-300 border border-gray-200'>
          <RadioGroup
            value={courseType}
            onValueChange={(value) =>
              handleChangeCourseType(
                value as 'onsiteStudents' | 'zoomStudents' | 'videoStudents',
              )
            }
          >
            <div className='flex flex-col lg:flex-row items-start gap-x-4'>
              <p className='flex items-center gap-3 font-bold text-lg text-gray-800 dark:text-gray-100 whitespace-nowrap pt-1.5'>
                <BookType className='w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0' />
                ประเภท:
              </p>
              <div className='flex flex-col gap-y-2'>
                {course?.isOnsite && (
                  <section className='group flex items-center space-x-3 p-2 rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors duration-200 -ml-2'>
                    {' '}
                    <RadioGroupItem
                      value='onsiteStudents'
                      id='onsiteStudents'
                      className='text-yellow-600 dark:text-yellow-400 border-yellow-600 dark:border-yellow-400 group-hover:scale-110 transition-transform duration-200'
                    />
                    <Label
                      htmlFor='onsiteStudents'
                      className='text-yellow-600 dark:text-yellow-400 font-semibold text-base group-hover:text-yellow-700 dark:group-hover:text-yellow-300 transition-colors duration-200 cursor-pointer'
                    >
                      Onsite
                    </Label>
                  </section>
                )}
                {course?.isZoom && (
                  <section className='group flex items-center space-x-3 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200 -ml-2'>
                    {' '}
                    <RadioGroupItem
                      value='zoomStudents'
                      id='zoomStudents'
                      className='text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400 group-hover:scale-110 transition-transform duration-200'
                    />
                    <Label
                      htmlFor='zoomStudents'
                      className='text-blue-600 dark:text-blue-400 font-semibold text-base group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200 cursor-pointer'
                    >
                      Zoom
                    </Label>
                  </section>
                )}
                {course?.isVideo && (
                  <section className='group flex items-center space-x-3 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200 -ml-2'>
                    {' '}
                    <RadioGroupItem
                      value='videoStudents'
                      id='videoStudents'
                      className='text-red-600 dark:text-red-400 border-red-600 dark:border-red-400 group-hover:scale-110 transition-transform duration-200'
                    />
                    <Label
                      htmlFor='videoStudents'
                      className='text-red-600 dark:text-red-400 font-semibold text-base group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors duration-200 cursor-pointer'
                    >
                      Video
                    </Label>
                  </section>
                )}
              </div>
            </div>
          </RadioGroup>
        </article>
      </section>

      {/* WARNING SECTION */}
      {course && enrolledStudents.length > getMaxStudentsForCurrentType() && (
        <section className='grid grid-cols-1'>
          <article className='p-4 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex items-center gap-2'>
            <CircleAlert className='w-5 h-5 text-red-600 dark:text-red-400' />
            <p className='text-red-600 dark:text-red-400 font-semibold'>
              คำเตือน: จำนวนผู้ลงทะเบียนเต็มแล้ว
            </p>
          </article>
        </section>
      )}
    </>
  );
}
