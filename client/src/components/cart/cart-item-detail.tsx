import { CircleDollarSign, Clock, TicketPercent, Truck } from 'lucide-react';
import Image from 'next/image';
import { Dispatch, SetStateAction } from 'react';

import { StudentCart } from '@/components/cart/student-cart';

import { serverUrl } from '@/constant/env';

import { AdminType } from '@/types/admin-type';
import { StudentType } from '@/types/student-type';
import { CartItemType } from '@/types/user-type';
interface CartItemDetailProps {
  cartItem: CartItemType;
  settings: AdminType | null;
  setIsDialogSlipTotalOpen: Dispatch<SetStateAction<boolean>>;
}

export function CartItemDetail({
  cartItem,
  settings,
  setIsDialogSlipTotalOpen,
}: CartItemDetailProps) {
  return (
    <article className='grid auto-rows-min gap-4 md:grid-cols-2 grid-cols-1  w-full h-fit'>
      {/* SLIP IMAGE */}
      <section className='w-full shadow-md flex items-center justify-center text-center rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
        {cartItem.paymentImage && (
          <div className='relative w-full max-w-md'>
            <Image
              src={serverUrl + cartItem.paymentImage}
              alt='สลิปการชำระเงิน'
              className='w-full h-auto rounded-lg object-contain'
              width={500}
              height={500}
            />
          </div>
        )}

        {!cartItem.isPaymentSuccess && !cartItem.paymentImage && (
          <span className='font-bold text-4xl text-red-500'>
            ยังไม่มีสลิปในระบบ
          </span>
        )}

        {cartItem.orderStatus === 'success' &&
          cartItem.isPaymentSuccess &&
          !cartItem.paymentImage && (
            <span className='font-bold text-5xl text-blue-500 dark:text-blue-300'>
              จองที่นั่ง
            </span>
          )}
      </section>

      <section className='flex flex-col gap-y-4'>
        {/* LIST STUDENTS */}
        {cartItem.student.map((student: StudentType, index: number) => (
          <StudentCart key={index} student={student} />
        ))}

        {/* DISCOUNT */}
        {cartItem.discount !== 0 && (
          <article className='flex flex-wrap gap-2 p-4 w-full h-fit rounded-xl shadow-md text-black dark:text-white bg-slate-200/50 dark:bg-slate-800/50 '>
            <TicketPercent />
            ส่วนลด:{' '}
            <span className='font-normal'>
              {parseFloat(
                Math.trunc(cartItem.discount).toFixed(0),
              ).toLocaleString()}{' '}
              %
            </span>
          </article>
        )}

        {/* SENDING PRICE */}
        {cartItem.sendingPrice !== 0 && (
          <article className=' flex flex-wrap gap-2 p-4 w-full h-fit rounded-xl shadow-md text-black dark:text-white bg-slate-200/50 dark:bg-slate-800/50'>
            <Truck />
            ค่าจัดส่ง:{' '}
            <span className='font-normal'>
              {parseFloat(
                Math.trunc(cartItem.sendingPrice).toFixed(0),
              ).toLocaleString()}{' '}
              บาท
            </span>
          </article>
        )}

        {/* REJECT AT */}
        {cartItem.orderStatus === 'pending' &&
          cartItem.isPaymentSuccess === false &&
          !cartItem.paymentImage && (
            <article className='w-full h-fit rounded-xl shadow-md p-4 flex flex-wrap gap-2 bg-red-500 text-white dark:bg-slate-800'>
              <Clock />
              หมดเวลาการชำระเงิน:{' '}
              <span className='font-normal'>
                {(() => {
                  const deadlineDays = settings?.deadLine ?? 0;
                  const deadlineDate = new Date(cartItem.rejectedAt);
                  deadlineDate.setDate(deadlineDate.getDate() + deadlineDays);
                  const thMonths = [
                    'ม.ค.',
                    'ก.พ.',
                    'มี.ค.',
                    'เม.ย.',
                    'พ.ค.',
                    'มิ.ย.',
                    'ก.ค.',
                    'ส.ค.',
                    'ก.ย.',
                    'ต.ค.',
                    'พ.ย.',
                    'ธ.ค.',
                  ];

                  const day = deadlineDate.getDate();
                  const month = thMonths[deadlineDate.getMonth()];
                  const year = (deadlineDate.getFullYear() + 543)
                    .toString()
                    .slice(2);
                  const hour = deadlineDate
                    .getHours()
                    .toString()
                    .padStart(2, '0');
                  const minute = deadlineDate
                    .getMinutes()
                    .toString()
                    .padStart(2, '0');

                  return `${day} ${month} ${year} (${hour}:${minute})`;
                })()}
              </span>
            </article>
          )}

        {/* TOTAL AFTER DISCOUNT */}
        <article
          onClick={() => setIsDialogSlipTotalOpen(true)}
          className='cursor-pointer gap-1 rounded-xl bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 dark:border-gray-700 duration-300 from-green-500 to-green-600 text-white shadow-md hover:shadow-lg transition-shadow p-4 flex flex-wrap hover:scale-105 hover:-translate-y-1'
        >
          <span className='font-normal flex gap-1'>
            <CircleDollarSign /> จำนวนเงินทั้งหมด:{' '}
            {parseFloat(
              Math.trunc(cartItem.needToPay).toFixed(0),
            ).toLocaleString()}{' '}
            บาท
          </span>
          <span className='text-xs text-gray-200 w-full mt-1'>
            (แสดงรายละเอียด)
          </span>
        </article>
      </section>
    </article>
  );
}
