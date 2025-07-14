import { HandCoins } from 'lucide-react';
import { useRouter } from 'next/navigation';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { StudentType } from '@/types/student-type';
import { CartItemType } from '@/types/user-type';

interface DialogSlipTotalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItem: CartItemType;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function DialogSlipTotal({
  isOpen,
  onClose,
  cartItem,
}: DialogSlipTotalProps) {
  const router = useRouter();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl p-4 sm:p-6 rounded-xl'>
        <DialogHeader>
          <DialogTitle className='flex text-2xl items-center gap-2 text-blue-500'>
            <HandCoins /> รายละเอียดการชำระเงิน
          </DialogTitle>
        </DialogHeader>

        <DialogDescription className='sr-only'> </DialogDescription>
        <section className='space-y-4 px-4 text-black dark:text-white'>
          {/* PAYMENT DETAIL */}
          <h2 className='text-lg font-bold'>รายการคอร์ส</h2>
          <section className='border-b pb-2 space-y-2 overflow-y-auto max-h-[60vh]'>
            {cartItem.student.map((student: StudentType, index: number) => (
              <article
                key={index}
                className='grid grid-cols-10 auto-rows-min gap-1 bg-gray-200/60 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl p-2 items-center transition-colors'
                onClick={() => {
                  const courseIdWithoutLastChar = student.course_id.slice(
                    0,
                    -1,
                  );
                  const courseTypeSuffix = student.course_id.slice(-1);
                  router.push(
                    `/course/${courseIdWithoutLastChar}?type=${courseTypeSuffix}`,
                  );
                }}
              >
                {/* EMOJI */}
                <span className='text-xl self-center justify-self-center'>
                  👦🏻
                </span>
                <span className='text-xl self-center justify-self-center'>
                  📚
                </span>

                {/* NAME */}
                <span className='col-span-7 col-start-2 row-start-1 break-words self-center dark:text-gray-100'>
                  {student.name}
                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                    {' '}
                    ({student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'})
                  </span>
                </span>

                {/* COURSE NAME */}
                <span className='col-span-7 col-start-2 row-start-2 break-words self-center dark:text-gray-100'>
                  {student.course_id}
                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                    {' '}
                    [
                    {{
                      S: 'onsite',
                      Z: 'zoom',
                      V: 'video',
                    }[student.course_id.slice(-1)] ?? 'ไม่ทราบประเภท'}
                    ]
                  </span>
                </span>

                {/* PRICE */}
                <span className='col-span-2 row-span-2 col-start-9 row-start-1 text-nowrap justify-self-end self-center dark:text-gray-100'>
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
                  ค่าหนังสือ {cartItem.numberOfCourse.toLocaleString()} เล่ม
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
                {parseFloat(
                  Math.trunc(cartItem.needToPay).toFixed(0),
                ).toLocaleString()}{' '}
                บาท
              </span>
            </article>
          </section>
        </section>
      </DialogContent>
    </Dialog>
  );
}
