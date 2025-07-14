export const isProd = process.env.NODE_ENV === 'production';
export const isLocal = process.env.NODE_ENV === 'development';

export const showLogger = isLocal
  ? true
  : process.env.NEXT_PUBLIC_SHOW_LOGGER === 'true' || false;

export const serverUrl = isLocal
  ? 'http://localhost:8080'
  : process.env.NEXT_PUBLIC_SERVER_URL;

export const liffId = process.env.NEXT_PUBLIC_LIFF_ID;
