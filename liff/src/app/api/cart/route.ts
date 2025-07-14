import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

import {
  CartType,
  DeleteCartResponse,
  SendPaymentMessageResponse,
} from '@/types/user-type';

export const getUserCart = async (lineId: string): Promise<CartType> => {
  try {
    const response = await ax.get<CartType>(
      `${apiConfig.formPrefix}/userCart/${lineId}`,
    );
    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] getUserCart');
    throw error;
  }
};

export const sendPaymentMessage = async (
  userId: string,
): Promise<SendPaymentMessageResponse> => {
  try {
    const response = await ax.post<SendPaymentMessageResponse>(
      `${apiConfig.linePrefix}/send-payment-message`,
      { userId },
    );
    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] sendPaymentMessage');
    throw error;
  }
};

export const updateUserAddress = async (
  newAddress: string,
  lineId: string,
): Promise<string> => {
  try {
    const response = await ax.post<string>(
      `${apiConfig.formPrefix}/updateAddress`,
      {
        line_id: lineId,
        newAddress: newAddress,
      },
    );

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] updateUserAddress');
    throw error;
  }
};

export const deleteUserCart = async (
  lineId: string,
): Promise<DeleteCartResponse> => {
  try {
    const response = await ax.delete<DeleteCartResponse>(
      `${apiConfig.formPrefix}/cart/${lineId}`,
    );
    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] deleteUserCart');
    throw error;
  }
};
