import { Download, Filter } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type StudentFilterProps = {
  studentStatusFilter: string;
  setStudentStatusFilter: Dispatch<SetStateAction<string>>;
  showStudentType: boolean;
  setShowStudentType: Dispatch<SetStateAction<boolean>>;
  handleExportStudent: () => void;
};

export function StudentFilter({
  studentStatusFilter,
  setStudentStatusFilter,
  showStudentType,
  setShowStudentType,
  handleExportStudent,
}: StudentFilterProps) {
  return (
    <article className='flex items-center'>
      <h2 className='text-2xl text-nowrap font-semibold text-gray-800 dark:text-gray-100'>
        รายชื่อผู้ลงทะเบียนเรียน
      </h2>

      <Select
        value={studentStatusFilter}
        onValueChange={setStudentStatusFilter}
      >
        <SelectTrigger className='ml-auto max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะการได้เรียน' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600'>
            สถานะการได้เรียน
          </SelectItem>
          <SelectItem
            value='pending'
            className='text-yellow-500 focus:text-yellow-600 dark:focus:text-yellow-500 dark:focus:bg-gray-600'
          >
            รอดำเนินการ
          </SelectItem>
          <SelectItem
            value='confirm'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            ยืนยัน
          </SelectItem>
          <SelectItem
            value='reject'
            className='text-red-500 focus:text-red-600 dark:focus:text-red-500 dark:focus:bg-gray-600'
          >
            ปฏิเสธ
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        className={`ml-4 w-44  text-white font-bold px-6 py-2 rounded-lg flex items-center gap-2 border border-gray-300  dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-800  ${showStudentType
          ? 'bg-blue-500 hover:bg-blue-500'
          : 'bg-white hover:bg-white text-blue-500'
          }`}
        onClick={() => setShowStudentType((prev) => !prev)}
      >
        <Checkbox
          checked={showStudentType}
          onCheckedChange={(checked) => setShowStudentType(checked === true)}
          className='bg-white border border-gray-300 data-[state=checked]:bg-white data-[state=checked]:text-blue-500'
        />
        <label className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'>
          แสดงประเภทนักเรียน
        </label>
      </Button>

      <Button
        className='ml-4 w-40 bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2 rounded-lg shadow-md transition-colors'
        onClick={handleExportStudent}
      >
        <Download className='h-4 w-4' />
        Export
      </Button>
    </article>
  );
}
