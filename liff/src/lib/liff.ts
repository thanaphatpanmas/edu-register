import liff from '@line/liff';

import logger from '@/lib/logger';

import { liffId } from '@/constant/env';

export async function initLiff() {
  try {
    if (!liffId) {
      throw new Error('LIFF ID is not defined');
    }
    await liff.init({ liffId });
    logger('LIFF initialized');
  } catch (error) {
    logger({ object: error }, 'LIFF Initialization failed');
  }
}

export default liff;
