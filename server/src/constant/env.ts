import * as dotenv from 'dotenv';
dotenv.config();

export const isProd = () => process.env.NODE_ENV === 'production';
export const isLocal = () => process.env.NODE_ENV === 'development';

export const messagingApiPrefix = 'https://api.line.me/v2/bot';

export const PORT = process.env.PORT || 8080;

export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
export const LIFF_URL = process.env.LIFF_URL || 'http://localhost:4000';

export const JWT_SECRET = process.env.JWT_SECRET;
