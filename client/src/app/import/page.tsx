'use client';

import { Download, File, Info, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';

import logger from '@/lib/logger';
import useAx from '@/hooks/use-ax';
import { toast } from '@/hooks/use-toast';

import Loading from '@/components/loading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { getCourses } from '@/app/api/courses/route';
import {
  getCourseFile,
  getTemplateFile,
  uploadCourseFile,
} from '@/app/api/import/route';

import { importType } from '@/types/import-type';

// Constants
const COLUMNS: (keyof importType)[] = [
  'Course_ID',
  'Course_Name',
  'Day',
  'Number_of_Zoom_Students',
  'Number_of_Onsite_Students',
  'Number_of_Video_Students',
  'Teacher',
  'Time',
  'OnsitePrice',
  'ZoomPrice',
  'VideoPrice',
];

const THAI_HEADERS: Record<keyof importType, string> = {
  Course_ID: 'รหัส',
  Course_Name: 'ชื่อคอร์ส',
  Day: 'วัน',
  Number_of_Zoom_Students: 'จำนวน (Zoom)',
  Number_of_Onsite_Students: 'จำนวน (Onsite)',
  Number_of_Video_Students: 'จำนวน (Video)',
  Teacher: 'อาจารย์',
  Time: 'เวลา',
  OnsitePrice: 'ราคา (Onsite)',
  ZoomPrice: 'ราคา (Zoom)',
  VideoPrice: 'ราคา (Video)',
};

const VALID_DAYS = [
  'จันทร์',
  'Monday',
  'อังคาร',
  'Tuesday',
  'พุธ',
  'Wednesday',
  'พฤหัส',
  'Thursday',
  'ศุกร์',
  'Friday',
  'เสาร์',
  'Saturday',
  'อาทิตย์',
  'Sunday',
] as const;

type ValidDay = (typeof VALID_DAYS)[number];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
];

// Types
type ValidationError = {
  row: number;
  message: string;
};

// Validation utility functions
const validateRow = (row: importType, index: number): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Course_ID validation
  if (row.Course_ID) {
    if (
      typeof row.Course_ID !== 'string' ||
      row.Course_ID.length !== 4 ||
      !/^[A-Za-z0-9]+$/.test(row.Course_ID)
    ) {
      errors.push({
        row: index + 1,
        message: 'รหัสคอร์สต้องเป็นตัวอักษรภาษาอังกฤษหรือตัวเลข 4 ตัวเท่านั้น',
      });
    }
  }

  // Required field validation
  const requiredFields: (keyof importType)[] = [
    'Course_ID',
    'Course_Name',
    'Teacher',
  ];
  requiredFields.forEach((field) => {
    if (!row[field]) {
      errors.push({ row: index + 1, message: `ต้องระบุ ${field}` });
    }
  });

  // Numeric field validation
  const numericFields: (keyof importType)[] = [
    'Number_of_Onsite_Students',
    'Number_of_Zoom_Students',
    'Number_of_Video_Students',
    'OnsitePrice',
    'ZoomPrice',
    'VideoPrice',
  ];
  numericFields.forEach((field) => {
    const value = row[field];
    if (value !== undefined) {
      const numValue = Number(value);

      // Check if it's not a number or negative
      if (isNaN(numValue) || numValue < 0) {
        errors.push({
          row: index + 1,
          message: `${field} ต้องเป็นตัวเลขจำนวนเต็มบวกเท่านั้น`,
        });
        return;
      }

      // Check if it's an integer
      if (!Number.isInteger(numValue)) {
        errors.push({
          row: index + 1,
          message: `${field} ต้องเป็นตัวเลขจำนวนเต็มเท่านั้น`,
        });
        return;
      }

      // For price fields, check if it ends with 00
      if (field.includes('Price') && numValue % 100 !== 0) {
        errors.push({
          row: index + 1,
          message: `${field} ต้องเป็นตัวเลขจำนวนเต็มบวกที่ลงท้ายด้วย 00 เท่านั้น (เช่น 1800, 2100, 3000)`,
        });
      }
    }
  });

  // Day validation
  if (row.Day && !VALID_DAYS.includes(row.Day as ValidDay)) {
    errors.push({
      row: index + 1,
      message: 'Day ต้องเป็นวันในสัปดาห์ (จันทร์-อาทิตย์)',
    });
  }

  // Time validation
  if (row.Time) {
    const timeRegex = /^\d{2}:\d{2}\s-\s\d{2}:\d{2}\sน\.$/i;
    if (!timeRegex.test(row.Time)) {
      errors.push({
        row: index + 1,
        message:
          'Time ต้องอยู่ในรูปแบบ "HH:MM - HH:MM น." (เช่น "14:00 - 15:00 น.")',
      });
    } else {
      const [start, end] = row.Time.split(' - ');
      const [startHour, startMinute] = start.split(':').map(Number);
      const [endHour, endMinute] = end.split(' ')[0].split(':').map(Number);

      if (
        startHour > 23 ||
        startMinute > 59 ||
        endHour > 23 ||
        endMinute > 59
      ) {
        errors.push({
          row: index + 1,
          message: 'เวลาไม่ถูกต้อง (ชั่วโมง 0-23, นาที 0-59)',
        });
      }
    }
  }

  return errors;
};

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [excelData, setExcelData] = useState<importType[]>([]);
  const [haveCourse, setHaveCourse] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const { data: courses, isLoading } = useAx(getCourses);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return 'กรุณาอัปโหลดไฟล์ Excel เท่านั้น (.xls, .xlsx)';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'ขนาดไฟล์ต้องไม่เกิน 5MB';
    }
    return null;
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
      const error = validateFile(selectedFile);

      if (error) {
        toast({
          title: 'ข้อผิดพลาด',
          description: error,
          variant: 'destructive',
        });
        event.target.value = '';
        return;
      }

      setFile(selectedFile);
      await readExcelFile(selectedFile);
    }
  };

  const readExcelFile = async (file: File): Promise<void> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const data = new Uint8Array(arrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json<importType>(sheet, {
        defval: '',
      });

      const filteredData = jsonData.filter((row) => {
        return COLUMNS.some((key) => row[key] !== '' && row[key] != null);
      });

      setExcelData(filteredData);
    } catch (error) {
      logger({ object: error }, '[IMPORT readExcelFile]');
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการอ่านไฟล์ Excel',
        variant: 'destructive',
      });
    }
  };

  const handleUpload = async () => {
    try {
      if (!file) {
        toast({
          title: 'ข้อผิดพลาด',
          description: 'กรุณาเลือกไฟล์ก่อนอัปโหลด',
          variant: 'destructive',
        });
        return;
      }

      if (excelData.length === 0) {
        toast({
          title: 'ข้อผิดพลาด',
          description: 'ไฟล์ไม่มีข้อมูล',
          variant: 'destructive',
        });
        return;
      }

      const validationErrors: ValidationError[] = [];
      excelData.forEach((row, index) => {
        validationErrors.push(...validateRow(row, index));
      });

      if (validationErrors.length > 0) {
        toast({
          title: 'ข้อผิดพลาดในการตรวจสอบข้อมูล',
          description: (
            <div className='max-h-48 overflow-y-auto'>
              {validationErrors.map((error, index) => (
                <div key={index}>
                  บรรทัด {error.row + 1}: {error.message}
                </div>
              ))}
            </div>
          ),
          variant: 'destructive',
        });
        return;
      }

      setIsUploading(true);
      const response = await uploadCourseFile(file);
      if (response) {
        toast({
          title: 'สำเร็จ✅',
          description: 'อัปเดตข้อมูลสำเร็จ',
        });
        // Reset form after successful upload
        setFile(null);
        setExcelData([]);
        const fileInput = document.getElementById(
          'fileUpload',
        ) as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      }
    } catch (error) {
      logger({ object: error }, '[IMPORT handleUpload]');
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSampleDownload = async () => {
    try {
      let fileBlob: Blob;
      let fileName: string;

      if (haveCourse) {
        fileBlob = await getCourseFile();
        fileName = 'course_file.xlsx';
      } else {
        fileBlob = await getTemplateFile();
        fileName = 'template_file.xlsx';
      }

      const url = window.URL.createObjectURL(fileBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      logger({ object: error }, '[IMPORT handleSampleDownload]');
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = () => {
    try {
      setFile(null);
      setExcelData([]);
      const fileInput = document.getElementById(
        'fileUpload',
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      toast({
        title: '✅ สำเร็จ',
        description: 'ลบไฟล์เรียบร้อย',
      });
    } catch (error) {
      logger({ object: error }, '[IMPORT handleDelete]');
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการลบไฟล์',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    setHaveCourse(Boolean(courses?.length));
  }, [courses]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <main className='flex flex-1 flex-col gap-4 p-6 pt-0'>
      <article className='flex flex-col rounded-xl'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-4xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <span>อัปโหลดข้อมูล</span>
          </h1>
          <Button
            className='ml-auto font-bold w-fit h-fit text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={handleSampleDownload}
            disabled={isUploading}
          >
            <Download className='h-4 w-4 mr-2' />
            {haveCourse ? 'ดาวน์โหลดข้อมูลคอร์ส' : 'ดาวน์โหลดตัวอย่างนำเข้า'}
          </Button>
        </article>

        <div className='flex justify-center p-6 mt-4 rounded-2xl bg-slate-100 dark:bg-slate-800 gap-4 items-center flex-col'>
          {file && (
            <section className='text-center font-bold text-green-600 flex items-center gap-2'>
              <File className='h-4 w-4' />
              <span>ไฟล์ที่เลือก: {file.name}</span>
            </section>
          )}
          <p className='text-sm text-gray-500 '>
            รองรับไฟล์ Excel (.xls, .xlsx) ขนาดไม่เกิน 5MB
          </p>
          <Input
            className='mx-auto w-fit'
            id='fileUpload'
            type='file'
            accept='.xls, .xlsx'
            onChange={handleFileChange}
            disabled={isUploading}
          />

          <Button
            className='mx-auto font-bold w-fit h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={handleUpload}
            disabled={!file || isUploading}
          >
            {isUploading ? (
              <>
                <span className='animate-spin mr-2'>⏳</span>
                กำลังอัปโหลด...
              </>
            ) : (
              'ยืนยันการอัปโหลด'
            )}
          </Button>
        </div>
      </article>

      <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
        <Info className='flex-shrink-0' />
        <div className='flex flex-col font-normal'>
          <p className='italic'>
            {haveCourse
              ? 'ระบบมีข้อมูลคอร์สอยู่แล้ว การอัปโหลดจะเป็นการอัปเดตข้อมูลโดยดาวน์โหลดไฟล์คอร์สปัจจุปันได้ที่มุมขวา'
              : 'ยังไม่มีข้อมูลคอร์สในระบบ กรุณาอัปโหลดไฟล์เพื่อเพิ่มข้อมูลใหม่โดยดาวน์โหลดไฟล์แบบนำเข้าได้ที่มุมขวา'}
          </p>
        </div>
      </article>

      {excelData.length > 0 && (
        <section className='rounded-xl bg-white p-3 dark:bg-slate-900'>
          <div className='flex justify-between items-center mb-4'>
            <h2 className='text-xl font-bold'>ข้อมูลจาก Excel</h2>
            <Button
              variant='outline'
              size='sm'
              onClick={handleDelete}
              disabled={isUploading || !file}
              className='text-red-600 hover:text-red-700 item dark:hover:text-red-400'
            >
              <Trash className='h-2 w-2' />
              ลบไฟล์
            </Button>
          </div>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader className='bg-primary-blue-400 dark:bg-slate-800 sticky top-0'>
                <TableRow>
                  <TableHead className='text-white'>บรรทัด</TableHead>
                  {COLUMNS.map((key) => (
                    <TableHead
                      className={`text-white ${
                        [
                          'Number_of_Zoom_Students',
                          'Number_of_Onsite_Students',
                          'Number_of_Video_Students',
                        ].includes(key)
                          ? 'w-1'
                          : ''
                      }`}
                      key={key}
                    >
                      {THAI_HEADERS[key]}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {excelData.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    <TableCell className='font-medium'>
                      {rowIndex + 2}
                    </TableCell>
                    {COLUMNS.map((key) => (
                      <TableCell key={key}>
                        {row[key] != null && row[key] !== ''
                          ? String(row[key])
                          : '-'}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      )}
    </main>
  );
}
