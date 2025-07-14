import { Search, User } from 'lucide-react';
import {
  BookMarked,
  Download,
  GraduationCap,
  MapPin,
  Monitor,
  Video,
} from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { CourseType } from '@/types/course-type';

type CourseTeacherFilterProps = {
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  teacherFilter: string;
  setTeacherFilter: Dispatch<SetStateAction<string>>;
  teachers: string[] | null;
};

export function CourseTeacherFilter({
  searchTerm,
  setSearchTerm,
  teacherFilter,
  setTeacherFilter,
  teachers,
}: CourseTeacherFilterProps) {
  return (
    <section className='gap-4 w-full flex items-center'>
      {/* SEARCH BAR */}
      <article className='relative flex-1 items-center'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500' />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder='ค้นหาชื่อคอร์ส...'
          className='pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white'
        />
      </article>

      {/* TEACHER FILTER */}
      <Select
        value={teacherFilter}
        onValueChange={(value) => setTeacherFilter(value)}
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectValue placeholder='เลือกอาจารย์' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600'>
            <div className='flex items-center gap-2'>
              <GraduationCap className='h-4 w-4' />
              <span>ทั้งหมด</span>
            </div>
          </SelectItem>
          {(teachers ?? []).map((teacher: string) => (
            <SelectItem
              key={teacher}
              value={teacher}
              className='dark:focus:bg-gray-600'
            >
              <div className='flex items-center gap-2'>
                <User className='h-4 w-4' />
                <span>{teacher}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </section>
  );
}

interface CourseTypeFilterProps {
  teacherFilter: string;
  courseTypeFilter: string;
  setCourseTypeFilter: (val: 'all' | 'onsite' | 'zoom' | 'video') => void;
  handleExportCourses: () => void;
  courses: CourseType[];
}

export function CourseTypeFilter({
  teacherFilter,
  courseTypeFilter,
  setCourseTypeFilter,
  courses,
  handleExportCourses,
}: CourseTypeFilterProps) {
  return (
    <section className='cursor-pointer flex items-center justify-between p-4 dark:border-gray-700 bg-primary-blue-400 dark:bg-gray-800'>
      <span className='flex font-bold text-xl gap-2 text-white'>
        {teacherFilter === 'all' ? (
          <>
            <BookMarked className='h-6 w-6' />
            <span>คอร์สทั้งหมด</span>
          </>
        ) : (
          <>
            <GraduationCap className='h-6 w-6' />
            <span>{teacherFilter}</span>
          </>
        )}
      </span>

      {/* COURSE TYPE FILTER */}
      <article className='flex gap-2'>
        {courses.some((course) => course.isOnsite) && (
          <Badge
            variant={courseTypeFilter === 'onsite' ? 'default' : 'outline'}
            className={`flex items-center ${
              courseTypeFilter === 'onsite'
                ? 'bg-green-500 hover:bg-green-500'
                : 'border border-white text-white hover:bg-white/10 dark:border-gray-500 dark:text-gray-200'
            }`}
            onClick={() =>
              setCourseTypeFilter(
                courseTypeFilter === 'onsite' ? 'all' : 'onsite',
              )
            }
          >
            <MapPin className='h-4 w-4 mr-1' /> Onsite
          </Badge>
        )}
        {courses.some((course) => course.isZoom) && (
          <Badge
            variant={courseTypeFilter === 'zoom' ? 'default' : 'outline'}
            className={`flex items-center ${
              courseTypeFilter === 'zoom'
                ? 'bg-blue-500 hover:bg-blue-500'
                : 'border border-white text-white hover:bg-white/10 dark:border-gray-500 dark:text-gray-200'
            }`}
            onClick={() =>
              setCourseTypeFilter(courseTypeFilter === 'zoom' ? 'all' : 'zoom')
            }
          >
            <Monitor className='h-4 w-4 mr-1' /> Zoom
          </Badge>
        )}
        {courses.some((course) => course.isVideo) && (
          <Badge
            variant={courseTypeFilter === 'video' ? 'default' : 'outline'}
            className={`flex items-center transition-colors ${
              courseTypeFilter === 'video'
                ? 'bg-yellow-500 hover:bg-yellow-400'
                : 'border border-white text-white hover:bg-white/10 dark:border-gray-500 dark:text-gray-200'
            }`}
            onClick={() =>
              setCourseTypeFilter(
                courseTypeFilter === 'video' ? 'all' : 'video',
              )
            }
          >
            <Video className='h-4 w-4 mr-1' /> Video
          </Badge>
        )}

        {/* EXPORT */}
        <Button
          onClick={handleExportCourses}
          className='w-40 bg-white hover:bg-gray-100 text-blue-600 font-bold px-6 py-2 rounded-lg shadow-md transition-colors'
        >
          <Download className='h-4 w-4' />
          Export
        </Button>
      </article>
    </section>
  );
}
