import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

// import { AdminType } from '@/types/admin-type';

// !UDATE PROMISE TYPE

export const getAdminSetting = async () => {
  try {
    const adminSetting = await ax.get(`${apiConfig.adminPrefix}/admin_setting`);
    return adminSetting.data.data[0];
  } catch (error) {
    logger({ object: error }, '[API] getAdminSetting');
  }
};

export const getPaymentImage = async () => {
  try {
    const response = await ax.get(`${apiConfig.adminPrefix}/payment-image`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(response.data);
  } catch (error) {
    logger({ object: error }, '[API] getPaymentImage');
  }
};

export const uploadPaymentImage = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await ax.post(
      `${apiConfig.adminPrefix}/upload-payment`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] uploadPaymentImage');
    throw error;
  }
};

export const updateBookPrice = async (data: { bookPrice: number }) => {
  try {
    const updateBookPrice = await ax.patch(
      `${apiConfig.adminPrefix}/Update-bookPrice`,
      data,
    );
    return updateBookPrice.data.data;
  } catch (error) {
    logger({ object: error }, '[API] updateBookPrice');
  }
};

export const updateDiscount = async (data: { discount2: number }) => {
  try {
    const updateDiscount2 = await ax.patch(
      `${apiConfig.adminPrefix}/Update-discount2`,
      data,
    );
    const updateDiscount3 = await ax.patch(
      `${apiConfig.adminPrefix}/Update-discount3`,
      data,
    );
    return {
      discount2: updateDiscount2.data.data,
      discount3: updateDiscount3.data.data,
    };
  } catch (error) {
    logger({ object: error }, '[API] updateDiscount');
  }
};

export const updateDeadLine = async (data: { deadLine: number }) => {
  try {
    const updateDeadLine = await ax.patch(
      `${apiConfig.adminPrefix}/Update-deadLine`,
      data,
    );
    return updateDeadLine.data.data;
  } catch (error) {
    logger({ object: error }, '[API] updateDeadLine');
  }
};

export const updateDateRound = async (data: {
  first_start: Date;
  first_end: Date;
  second_start: Date;
  second_end: Date;
}) => {
  const { first_start, first_end, second_start, second_end } = data;

  try {
    const updateRound1 = await ax.patch(
      `${apiConfig.adminPrefix}/Update-Round1`,
      { first_start, first_end },
    );
    const updateRound2 = await ax.patch(
      `${apiConfig.adminPrefix}/Update-Round2`,
      { second_start, second_end },
    );
    return {
      updateRound1: updateRound1.data.data,
      updateRound2: updateRound2.data.data,
    };
  } catch (error) {
    logger({ object: error }, '[API] updateDateRound');
  }
};

export const deleteAllData = async () => {
  try {
    const deleteAllData = await ax.delete(`${apiConfig.adminPrefix}/reSeason`);
    return deleteAllData.data;
  } catch (error) {
    logger({ object: error }, '[API] deleteAll');
  }
};

export const updateBankAccount = async (data: {
  Bank_Code: string;
  BanK_account_name: string;
  BanK_account_number: string;
}) => {
  try {
    const updateBankAccount = await ax.patch(
      `${apiConfig.adminPrefix}/Update-Bankaccount`,
      {
        Bank_Code: data.Bank_Code,
        BanK_account_name: data.BanK_account_name,
        BanK_account_number: data.BanK_account_number,
      },
    );
    return updateBankAccount.data.data;
  } catch (error) {
    logger({ object: error }, '[API] updateBankAccount');
  }
};

export const updateSendingPrice = async (data: { sendingPrice: number }) => {
  try {
    const response = await ax.patch(
      `${apiConfig.adminPrefix}/Update-sendingPrice`,
      data,
    );
    return response.data;
  } catch (error) {
    logger({ object: error, data }, '[API] updateSendingPrice');
    return undefined;
  }
};
