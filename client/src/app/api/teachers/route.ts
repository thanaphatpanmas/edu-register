import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

export const getTeacherNames = async (): Promise<string[]> => {
  try {
    const teachers = await ax.get<string[]>(
      `${apiConfig.courseEndpoint}/teacher-names`,
    );
    return teachers.data;
  } catch (error) {
    logger({ object: error }, '[API] getTeacherNames');
    throw error;
  }
};
