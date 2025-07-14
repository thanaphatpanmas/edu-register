import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

import { CourseType } from '@/types/course-type';
import { CartItemType } from '@/types/user-type';

export const getCourses = async (): Promise<CourseType[]> => {
  try {
    const courses = await ax.get<CourseType[]>(`${apiConfig.courseEndpoint}`);
    return courses.data || [];
  } catch (error) {
    logger({ object: error }, '[API] getCourses');
    throw error;
  }
};

export const getCourseById = async (id: string): Promise<CourseType> => {
  try {
    const course = await ax.get<CourseType>(
      `${apiConfig.courseEndpoint}/${id}`,
    );
    return course.data;
  } catch (error) {
    logger({ object: error }, '[API] getCourseById');
    throw error;
  }
};

export const getCartItemByStudent = async (
  studentId: string,
): Promise<CartItemType> => {
  try {
    const cartItem = await ax.get<CartItemType>(
      `${apiConfig.userEndpoint}/find-by-student/${studentId}`,
    );
    return cartItem.data;
  } catch (error) {
    logger({ object: error }, '[API] getCartItemByStudent');
    throw error;
  }
};

export const updateStudentCount = async (
  course_id: string,
  numOnsiteStudents: number | null,
  numZoomStudents: number | null,
  numVideoStudents: number | null,
) => {
  try {
    const payload: {
      course_id: string;
      numOnsiteStudents?: number;
      numZoomStudents?: number;
      numVideoStudents?: number;
    } = {
      course_id,
    };

    if (numOnsiteStudents !== null)
      payload.numOnsiteStudents = numOnsiteStudents;
    if (numZoomStudents !== null) payload.numZoomStudents = numZoomStudents;
    if (numVideoStudents !== null) payload.numVideoStudents = numVideoStudents;

    const response = await ax.post<CartItemType>(
      `${apiConfig.courseEndpoint}/update-student-numbers`,
      payload,
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] updateStudentCount');
    throw error;
  }
};
