// MAIN TYPE
import { StudentType } from '@/types/student-type';

export interface CourseType {
  _id: string;
  course_id: string;
  teacher: string;
  course_name: string;
  numOnsiteStudents?: number;
  numZoomStudents?: number;
  numVideoStudents?: number;
  day: string;
  time: string;
  isOnsite: boolean;
  isZoom: boolean;
  isVideo: boolean;
  onsitePrice: number;
  zoomPrice: number;
  videoPrice: number;
  onsiteStudents?: StudentType[] | string[];
  zoomStudents?: StudentType[] | string[];
  videoStudents?: StudentType[] | string[];
}
