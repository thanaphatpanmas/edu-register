import axios from 'axios';

import { serverUrl } from '@/constant/env';

const ax = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

export default ax;
