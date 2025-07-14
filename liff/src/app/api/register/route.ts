import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

import { TeacherCourses } from '@/types/course-type';
import {
  addressResponse,
  FormDataBody,
  GeneralSettings,
} from '@/types/register-page';

export const getAllCourses = async (): Promise<TeacherCourses> => {
  try {
    const response = await ax.get<TeacherCourses>(
      `${apiConfig.formPrefix}/allCourse`,
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getAllCourses');
    throw error;
  }
};

export const getUserAddress = async (
  userId: string,
): Promise<addressResponse> => {
  try {
    const response = await ax.get<addressResponse>(
      `${apiConfig.formPrefix}/address/${userId}`,
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getUserAddress');
    throw error;
  }
};

export const getGeneralSettings = async (): Promise<GeneralSettings> => {
  try {
    const response = await ax.get<GeneralSettings>(
      `${apiConfig.formPrefix}/setupFormData`,
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getGeneralSettings');
    throw error;
  }
};

export const registerUser = async (formData: FormDataBody) => {
  try {
    const response = await ax.post(
      `${apiConfig.formPrefix}/submitForm`,
      formData,
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] registerUser');
    throw error;
  }
};
