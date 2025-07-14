'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export default function AccountPage() {
  const { toast } = useToast();

  const FormSchema = z
    .object({
      username: z.string().min(2, {
        message: 'required',
      }),
      password: z.string().min(2, {
        message: 'required',
      }),
      confirmPassword: z.string().min(2, {
        message: 'required',
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    toast({
      title: 'You submitted the following values:',
      description: (
        <pre className='mt-2 flex flex-col w-[340px] rounded-md bg-slate-950 p-4'>
          <code className='text-white'>
            Password:{JSON.stringify(data.password, null, 2)}
          </code>
        </pre>
      ),
    });
  }

  return (
    <main className='flex flex-1 flex-col gap-4 p-4 pt-0'>
      {/* Account Setting */}
      <article className='flex flex-col gap-4 p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <h1 className='mx-auto gap-2 flex text-center items-center text-xl font-bold'>
            <User />
            Account Setting
          </h1>
        </article>
        <article className='flex flex-col gap-4 w-1/3 justify-center mx-auto'>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className='flex flex-col gap-4 mt-2'
            >
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder='Username' {...field} />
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
                      <Input
                        placeholder='Password'
                        type='password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='confirmPassword'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder='Confirm password'
                        type='password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                className='mx-auto font-bold w-fit h-fit text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
                variant='outline'
                type='submit'
              >
                Reset Password
              </Button>
            </form>
          </Form>
        </article>
      </article>
    </main>
  );
}
