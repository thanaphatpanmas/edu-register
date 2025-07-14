import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';

import { UserType } from '@/types/user-type';

export const getUsers = async (): Promise<UserType[]> => {
  try {
    const users = await ax.get<UserType[]>(`${apiConfig.userEndpoint}`);
    return users.data;
  } catch (error) {
    logger({ object: error }, '[API] getUsers');
    throw error;
  }
};

export const changeCartStatus = async (
  userId: string,
  rejectedAt: string,
  paymentImage: string,
  orderStatus: string,
) => {
  try {
    const response = await ax.patch(`${apiConfig.userEndpoint}/cart-status`, {
      userId: userId,
      rejectedAt: rejectedAt,
      paymentImage: paymentImage,
      orderStatus: orderStatus,
    });

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] changeCartStatus');
    throw error;
  }
};

export const checkSlipCart = async (paymentImage: string) => {
  try {
    const response = await ax.post(`${apiConfig.userEndpoint}/CheckSlip`, {
      paymentImage: paymentImage,
    });

    return response.data;
  } catch (error) {
    logger({ object: error }, '[API] checkSlipCart');
    throw error;
  }
};
