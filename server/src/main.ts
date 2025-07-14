import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as path from 'path';
import * as cookieParser from 'cookie-parser';

import { PORT, CLIENT_URL, LIFF_URL } from './constant/env';

// import { ValidationPipe } from '@nestjs/common';

// !FIX ValidationPipe HAVE ERROR WITH LOGIN FUNCTION.

async function bootstrap() {
  try {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.use(cookieParser());

    // app.useGlobalPipes(
    //   new ValidationPipe({
    //     whitelist: true,
    //     forbidNonWhitelisted: true,
    //   }),
    // );

    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:4000',
      LIFF_URL,
      CLIENT_URL,
    ];
    app.useStaticAssets(path.resolve(process.cwd(), 'src', 'storage'), {
      prefix: '/storage/',
    });

    app.enableCors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, origin);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      credentials: true,
    });

    await app.listen(PORT);
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
  } catch (error) {
    console.error('❌ Error starting the server:', error);
    process.exit(1);
  }
}

void (async () => {
  await bootstrap();
})();
