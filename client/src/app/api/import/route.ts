import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

export const getTemplateFile = async (): Promise<Blob> => {
  try {
    const response = await ax.get(
      `${apiConfig.adminPrefix}/download-excel-template`,
      {
        responseType: 'blob',
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getTemplateFile');
    throw error;
  }
};

export const getCourseFile = async (): Promise<Blob> => {
  try {
    const response = await ax.get(
      `${apiConfig.adminPrefix}/export-courses-to-excel`,
      {
        responseType: 'blob',
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getCourseFile');
    throw error;
  }
};

export const uploadCourseFile = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await ax.post(
      `${apiConfig.adminPrefix}/upload-excel`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] uploadCourseFile');
    throw error;
  }
};
