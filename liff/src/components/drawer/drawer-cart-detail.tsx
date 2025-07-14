'use client';

import { HandCoins } from 'lucide-react';

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';

import { StudentType } from '@/types/student-type';
import { CartItemType } from '@/types/user-type';

interface CartDetailProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  cartItem: CartItemType;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function DrawerCartDetail({
  isOpen,
  onClose,
  cartItem,
}: CartDetailProps) {
  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className='w-full max-w-2xl p-2 mx-auto rounded-t-xl'>
        <DrawerHeader>
          <DrawerTitle className='flex text-2xl items-center gap-2 text-blue-500'>
            <HandCoins /> รายละเอียดการชำระเงิน
          </DrawerTitle>
        </DrawerHeader>

        <DrawerDescription className='sr-only'></DrawerDescription>
        <article className='space-y-4 px-4 text-black dark:white'>
          {/* PAYMENT DETAIL */}
          <h2 className='text-lg font-bold'>รายการคอร์ส</h2>
          <section className='border-b pb-2 space-y-2 overflow-y-auto max-h-[60vh]'>
            {cartItem.student.map((student: StudentType, index: number) => (
              <article
                key={index}
                className='grid grid-cols-10 auto-rows-min gap-1 bg-gray-200/60 rounded-xl p-2 items-center'
              >
                {/* EMOJI */}
                <span className='text-xl self-center justify-self-center'>
                  {student.status === 'confirm'
                    ? '✅'
                    : student.status === 'reject'
                    ? '❌'
                    : student.status === 'pending'
                    ? '⏳'
                    : '👦🏻'}{' '}
                </span>
                <span className='text-xl self-center justify-self-center'>
                  📚
                </span>

                {/* NAME */}
                <span className='col-span-7 col-start-2 row-start-1 break-words self-center'>
                  {student.name}
                  <span className='text-xs text-gray-500'>
                    {' '}
                    ({student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'})
                  </span>
                </span>

                {/* COURSE NAME */}
                <span className='col-span-7 col-start-2 row-start-2 break-words self-center'>
                  {student.course_name}
                  <span className=' text-xs text-gray-500'>
                    {' '}
                    [{student.course_type}]
                  </span>
                </span>

                {/* PRICE */}
                <span className='col-span-2 row-span-2 col-start-9 row-start-1 text-nowrap justify-self-end self-center'>
                  {parseFloat(
                    Math.trunc(student.priceBeforeDiscount).toFixed(0),
                  ).toLocaleString()}{' '}
                  บาท
                </span>
              </article>
            ))}
          </section>

          <section className='text-lg'>
            {/* TOTAL PRICE BEFORE DISCOUNT */}
            <article className='flex justify-between'>
              <span>ยอดรวม</span>
              <span>
                {' '}
                {parseFloat(
                  Math.trunc(cartItem.costBeforeDiscount).toFixed(0),
                ).toLocaleString()}{' '}
                บาท
              </span>
            </article>

            {/* DISCOUNT (%) */}
            {cartItem.discount !== 0 && (
              <article className='flex justify-between text-red-500'>
                <span>
                  ส่วนลด{' '}
                  {parseFloat(
                    Math.trunc(cartItem.discount).toFixed(0),
                  ).toLocaleString()}
                  %
                </span>
                <span>
                  -
                  {parseFloat(
                    Math.trunc(
                      cartItem.costBeforeDiscount - cartItem.costAfterDiscount,
                    ).toFixed(0),
                  ).toLocaleString()}{' '}
                  บาท
                </span>
              </article>
            )}

            {/* BOOK PRICE */}
            {cartItem.bookCost !== 0 && (
              <article className='flex justify-between text-primary-blue-500'>
                <span>
                  ค่าหนังสือ{' '}
                  {parseFloat(
                    Math.trunc(cartItem.numberOfCourse).toFixed(0),
                  ).toLocaleString()}{' '}
                  เล่ม
                </span>
                <span>
                  +
                  {parseFloat(
                    Math.trunc(cartItem.bookCost).toFixed(0),
                  ).toLocaleString()}{' '}
                  บาท
                </span>
              </article>
            )}

            {/* SENDING PRICE */}
            {cartItem.sendingPrice !== 0 && (
              <article className='flex justify-between text-yellow-500'>
                <span>ค่าจัดส่ง</span>
                <span>
                  +
                  {parseFloat(
                    Math.trunc(cartItem.sendingPrice).toFixed(0),
                  ).toLocaleString()}{' '}
                  บาท
                </span>
              </article>
            )}

            {/* MONEY THAT SHOULD BE RETURNED */}
            {cartItem.needToPay !== cartItem.totalAfterDiscount && (
              <article className='flex justify-between text-green-500'>
                <span>เงินที่ควรได้รับคืน</span>
                <span>
                  -
                  {parseFloat(
                    Math.trunc(
                      cartItem.totalAfterDiscount - cartItem.needToPay,
                    ).toFixed(0),
                  ).toLocaleString()}{' '}
                  บาท
                </span>
              </article>
            )}

            <hr className='my-2' />

            {/* NEED TO PAY */}
            <article className='flex justify-between font-bold text-xl text-green-600'>
              <span>ยอดสุทธิ</span>
              <span>
                {' '}
                {parseFloat(
                  Math.trunc(cartItem.needToPay).toFixed(0),
                ).toLocaleString()}{' '}
                บาท
              </span>
            </article>
          </section>
        </article>
      </DrawerContent>
    </Drawer>
  );
}
