import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

import { StudentInfoType } from '@/types/student-type';

export const getStudents = async (): Promise<StudentInfoType[]> => {
  try {
    const students = await ax.get<StudentInfoType[]>(
      `${apiConfig.studentEndpoint}/student-page`,
    );

    return students.data;
  } catch (error) {
    logger({ object: error }, '[API] getStudents');
    throw error;
  }
};

export const updateStudentStatus = async (id: string, data: string) => {
  try {
    const response = await ax.patch(
      `${apiConfig.studentEndpoint}/status/${id}`,
      {
        status: data,
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] updateStudentStatus');
    throw error;
  }
};
