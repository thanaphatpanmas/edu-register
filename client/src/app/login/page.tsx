'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, LogIn, Moon, Sun, User } from 'lucide-react';
import { useTheme } from 'next-themes';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import logger from '@/lib/logger';

import Button from '@/components/ui/buttons/Button';
import IconButton from '@/components/ui/buttons/IconButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

import { adminLogin } from '../api/admin/route';

const FormSchema = z.object({
  username: z.string().min(5, {
    message: 'ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 5 ตัวอักษร',
  }),
  password: z.string().min(6, {
    message: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร',
  }),
  rememberMe: z.boolean().default(false),
});

// !TEST จดจดรหัสผ่าน

export default function LoginPage() {
  const { theme, setTheme } = useTheme();
  const [mounted] = useState(false);
  const [loadingButton, setLoadingButton] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      username: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async () => {
    try {
      setLoadingButton(true);
      setError(null);

      const response = await adminLogin(form.getValues());

      if (!response) {
        throw new Error('ไม่ได้รับข้อมูลตอบกลับจากการล็อกอิน');
      }

      if (response?.access_token) {
        window.location.href = '/course';
      } else {
        throw new Error('ข้อมูลเข้าสู่ระบบไม่ถูกต้อง');
      }
    } catch (error) {
      if (error instanceof Error) {
        logger({ object: error }, '[Login] Failed');
        setError(error.message || 'การล็อกอินล้มเหลว กรุณาตรวจสอบข้อมูลของคุณ');
      } else {
        logger({ object: error }, '[Login] Failed - Unknown Error');
        setError('การล็อกอินล้มเหลว กรุณาตรวจสอบข้อมูลของคุณ');
      }
    } finally {
      setLoadingButton(false);
    }
  };

  return (
    <main className='min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-6'>
      <div className='absolute top-6 right-6'>
        {mounted && (
          <IconButton
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            variant={theme === 'dark' ? 'light' : 'dark'}
            icon={theme === 'dark' ? Sun : Moon}
            className='hover:scale-110 transition-transform'
          />
        )}
      </div>

      <Card className='w-full max-w-md bg-white/80 backdrop-blur-md shadow-lg border-none rounded-2xl'>
        <CardHeader className='space-y-4 pb-8'>
          <div className='flex justify-center'>
            {mounted && (
              <div
                className={`p-3 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                } shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300`}
              >
                <LogIn
                  size={36}
                  className={
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }
                />
              </div>
            )}
          </div>
          <CardTitle className='text-3xl font-semibold text-center text-blue-600'>
            Manage Registrants
          </CardTitle>
          <p className='text-2sm text-muted-foreground text-center'>
            เข้าสู่ระบบเพื่อเข้าใช้งาน
          </p>
        </CardHeader>
        <CardContent className='px-8 pb-8'>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className='relative'>
                        <User
                          size={20}
                          className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400'
                        />
                        <Input
                          placeholder='ชื่อผู้ใช้งาน'
                          className='h-12 bg-gray-100 dark:bg-gray-800 border-none rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:bg-gray-200 dark:focus:bg-gray-700 transition-all duration-200 pl-10'
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className='relative'>
                        <Lock
                          size={20}
                          className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400'
                        />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          placeholder='รหัสผ่าน'
                          className='h-12 bg-gray-100 dark:bg-gray-800 border-none rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:bg-gray-200 dark:focus:bg-gray-700 transition-all duration-200 pl-10 pr-10'
                          {...field}
                        />
                        <button
                          type='button'
                          onClick={() => setShowPassword(!showPassword)}
                          className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                        >
                          {showPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* <FormField
                control={form.control}
                name='rememberMe'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center space-x-2 space-y-0 ml-1'>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className='h-4 w-4'
                      />
                    </FormControl>
                    <div className='space-y-1 leading-none'>
                      <FormLabel className='text-sm font-normal cursor-pointer'>
                        จดจำรหัสผ่าน
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              /> */}

              {error && (
                <div className='text-red-500 text-sm text-center bg-red-50 p-3 rounded mt-4'>
                  {error}
                </div>
              )}

              <Button
                type='submit'
                variant='dark'
                isLoading={loadingButton}
                className='w-full h-12 rounded-lg bg-blue-600 hover:bg-blue-700 transition-all duration-200 flex justify-center items-center'
              >
                {loadingButton ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <footer className='absolute bottom-4 text-base text-gray-500'>
        © {new Date().getFullYear()} by{' '}
        <a href='/' className='text-blue-500 hover:underline font-medium'>
          PUPA
        </a>
      </footer>
    </main>
  );
}
