export type TeacherCourses = TeacherCourse[];

export interface TeacherCoursesResponse {
  data: TeacherCourse[];
}

export interface TeacherCourse {
  teacher: string;
  groupedCourses: GroupedCourse[];
}

export interface GroupedCourse {
  onsitePrice: number;
  zoomPrice: number;
  videoPrice: number;
  courses: Course[];
}

export interface Course {
  _id: string;
  course_id: string;
  teacher: string;
  course_name: string;
  numOnsiteStudents: number;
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
  isOnsiteFull?: boolean;
  isZoomFull?: boolean;
  isVideoFull?: boolean;
}

export interface SelectedCourse {
  courseName: string;
  coursesId: string;
  teacher: string;
  date: string;
  time: string;
  type: 'onsite' | 'zoom' | 'video';
  price: number;
}
