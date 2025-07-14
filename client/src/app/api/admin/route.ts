import Cookies from 'js-cookie';

import logger from '@/lib/logger';

import ax from '@/conf/ax';
import { apiConfig } from '@/constant/config';
import { isProd } from '@/constant/env';

import { AdminLoginResponseType, AdminType } from '@/types/admin-type';

export const adminLogin = async (
  data: AdminType,
): Promise<AdminLoginResponseType | undefined> => {
  try {
    const login = await ax.post(
      `${apiConfig.adminPrefix}${apiConfig.loginEndpoint}`,
      data,
    );
    const { access_token } = login.data;

    Cookies.set('token', access_token, {
      path: '/',
      secure: isProd,
      sameSite: isProd ? 'strict' : 'lax',
    });

    localStorage.setItem('selectedItem', 'คอร์ส');

    return login.data;
  } catch (error) {
    logger({ object: error }, '[API] adminLogin');
    return undefined;
  }
};

export const adminLogout = () => {
  Cookies.remove('token', { path: '/' });
  localStorage.removeItem('selectedItem');
  window.location.href = '/login';
};
