import { LogInIcon } from 'lucide-react';
import * as React from 'react';
import '@/lib/env';

import ButtonLink from '@/components/ui/links/ButtonLink';

export default function HomePage() {
  return (
    <main className='bg-gradient-to-br from-blue-50 to-white flex min-h-screen flex-col items-center justify-center py-16 px-4 text-center'>
      <h1 className='text-4xl font-extrabold text-gray-800 tracking-tight'>
        Manage Registrants
      </h1>

      <p className='mt-2 text-gray-500 text-lg'>
        เข้าสู่ระบบเพื่อจัดการรายชื่อผู้สมัครเรียน
      </p>

      <ButtonLink
        className='mt-6 px-6 py-3 text-base font-semibold'
        href='/login'
        variant='light'
      >
        <LogInIcon className='mr-2 h-5 w-5' />
        Login
      </ButtonLink>

      <footer className='absolute bottom-4 text-base text-gray-500'>
        © {new Date().getFullYear()} by{' '}
        <a href='/' className='text-blue-500 hover:underline font-medium'>
          PUPA
        </a>
      </footer>
    </main>
  );
}
