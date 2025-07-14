import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { Student, StudentInfoOnCourse } from './student.schema';

export type CourseDocument = HydratedDocument<Course>;

@Schema({ timestamps: true })
export class Course {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true })
  course_id: string;

  @Prop({ required: true })
  teacher: string;

  @Prop({ required: true })
  course_name: string;

  @Prop({ required: true })
  numOnsiteStudents: number;

  @Prop({ required: true })
  numZoomStudents: number;

  @Prop({ required: true })
  numVideoStudents: number;

  @Prop({ required: true })
  day: string;

  @Prop({ required: true })
  time: string;

  @Prop({ default: false })
  isOnsite: boolean;

  @Prop({ default: false })
  isZoom: boolean;

  @Prop({ default: false })
  isVideo: boolean;

  @Prop({ type: Number })
  onsitePrice: number;

  @Prop({ type: Number })
  zoomPrice: number;

  @Prop({ type: Number })
  videoPrice: number;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    default: [],
  })
  onsiteStudents: mongoose.Types.ObjectId[];

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    default: [],
  })
  zoomStudents: mongoose.Types.ObjectId[];

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    default: [],
  })
  videoStudents: mongoose.Types.ObjectId[];
}

export const CourseSchema = SchemaFactory.createForClass(Course);

export interface CourseColumn {
  Course_ID: string;
  Teacher: string;
  Course_Name: string;
  Number_of_Zoom_Students?: number;
  Number_of_Onsite_Students?: number;
  Number_of_Video_Students?: number;
  Day: string;
  Time: string;
  OnsitePrice: number;
  ZoomPrice: number;
  VideoPrice: number;
  isOnsite: string;
  isZoom: string;
  isVideo: string;
}

export interface CourseData {
  course_id: string;
  teacher: string;
  course_name: string;
  numOnsiteStudents: number;
  numVideoStudents: number;
  numZoomStudents: number;
  day: string;
  time: string;
  isOnsite: boolean;
  isZoom: boolean;
  isVideo: boolean;
  onsitePrice: number;
  zoomPrice: number;
  videoPrice: number;
  onsiteStudents: StudentInfoOnCourse[];
  zoomStudents: StudentInfoOnCourse[];
  videoStudents: StudentInfoOnCourse[];
}

// Represents a teacher and their grouped courses.
export interface TeacherGroupedCoursesResponse {
  teacher: string; // Teacher's name
  groupedCourses: GroupedCoursesResponse[]; // Array of grouped courses for that teacher
}

export interface AggregatedTeacherGroup {
  teacher: string; // The teacher's name
  courses: CourseForm[]; // Array of courses for that teacher
}
// Represents a single course's pricing details and associated courses.
export interface GroupedCoursesResponse {
  onsitePrice: number | null;
  zoomPrice: number | null;
  videoPrice: number | null;
  courses: CourseFormReturn[]; // Array of courses that match this pricing combination
}
// Represents the course structure.
export interface CourseForm {
  _id: mongoose.Types.ObjectId;
  course_id: string;
  teacher: string;
  course_name: string;
  numOnsiteStudents: number;
  numZoomStudents: number;
  numVideoStudents: number;
  day: string;
  time: string;
  isOnsite: boolean;
  isZoom: boolean;
  isVideo: boolean;
  onsitePrice: number | null;
  zoomPrice: number | null;
  videoPrice: number | null;
  isOnsiteFull: boolean | null;
  isZoomFull: boolean | null;
  isVideoFull: boolean | null;
  onsiteStudentDocs?: Student[];
  zoomStudentDocs?: Student[];
  videoStudentDocs?: Student[];
}

export interface CourseFormReturn {
  _id: mongoose.Types.ObjectId;
  course_id: string;
  teacher: string;
  course_name: string;
  numOnsiteStudents: number;
  numZoomStudents: number;
  numVideoStudents: number;
  day: string;
  time: string;
  isOnsite: boolean;
  isZoom: boolean;
  isVideo: boolean;
  onsitePrice: number | null;
  zoomPrice: number | null;
  videoPrice: number | null;
  isOnsiteFull: boolean | null;
  isZoomFull: boolean | null;
  isVideoFull: boolean | null;
}
