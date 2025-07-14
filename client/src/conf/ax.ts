import axios from 'axios';
import Cookies from 'js-cookie';

import { apiConfig } from '@/constant/config';
import { serverUrl } from '@/constant/env';

const ax = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

ax.interceptors.request.use(
  function (config) {
    const currentJwt = Cookies.get('token');
    if (currentJwt && config.url !== apiConfig.loginEndpoint) {
      config.headers['Authorization'] = `Bearer ${currentJwt}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

export default ax;
