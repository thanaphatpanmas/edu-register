import { StudentItem } from '@/components/cart/student-item';
import { Button } from '@/components/ui/button';

import { GeneralSettings } from '@/types/register-page';
import { StudentType } from '@/types/student-type';
import { CartItemType, filteredStudent } from '@/types/user-type';

interface CartItemProps {
  generalSettings: GeneralSettings | null;
  cartItem: CartItemType;
  index: number;
  filterDuplicateStudents: (students: StudentType[]) => filteredStudent[];
  handlePayment: () => void;
  setSelectedCartItem: (cartItem: CartItemType | null) => void;
  setIsDrawerCartDetailOpen: (open: boolean) => void;
  setIsDialogDeleteCartOpen: (open: boolean) => void;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function CartItem({
  generalSettings,
  cartItem,
  index,
  filterDuplicateStudents,
  handlePayment,
  setSelectedCartItem,
  setIsDrawerCartDetailOpen,
  setIsDialogDeleteCartOpen,
}: CartItemProps) {
  const filteredStudents = filterDuplicateStudents(cartItem.student);

  return (
    <section
      key={index}
      className='space-y-2 border rounded-md p-3 bg-white border-gray-300'
    >
      <header className='flex flex-row text-sm justify-between items-center'>
        <span>รายการที่ {index + 1}</span>

        {/* ACTIONS */}
        <article className='space-x-2'>
          {!cartItem.isPaymentSuccess && cartItem.orderStatus === 'pending' && (
            <Button
              type='button'
              className='bg-red-500 hover:bg-red-600 h-8 text-white inline-flex items-center rounded-lg px-4 text-sm'
              onClick={() => {
                setIsDialogDeleteCartOpen(true);
              }}
            >
              ลบ
            </Button>
          )}
          <Button
            type='button'
            className='bg-blue-500 hover:bg-blue-600 h-8 text-white inline-flex items-center rounded-lg px-4 text-sm'
            onClick={() => {
              setSelectedCartItem(cartItem);
              setIsDrawerCartDetailOpen(true);
            }}
          >
            รายละเอียด
          </Button>
        </article>
      </header>

      {/* LIST STUDENTS */}
      {filteredStudents.map((student, stuIndex) => (
        <StudentItem key={stuIndex} student={student} />
      ))}

      {/* DISCOUNT */}
      {cartItem.discount !== 0 && (
        <article className='flex justify-between text-red-500 ml-1'>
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
        <article className='flex justify-between text-primary-blue-500 ml-1'>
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
        <article className='flex justify-between text-yellow-500 ml-1'>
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

      {/* NEED TO PAY */}
      <article className='flex flex-row justify-between p-2 bg-yellow-500 text-white font-medium rounded-lg text-sm text-start'>
        <span>ยอดรวม</span>
        <span>
          {parseFloat(
            Math.trunc(cartItem.needToPay).toFixed(0),
          ).toLocaleString()}{' '}
          บาท
        </span>
      </article>

      {/* ORDER STATUS */}
      {cartItem.orderStatus === 'pending' && !cartItem.isPaymentSuccess && (
        <article className='flex flex-row items-center justify-between p-2 bg-orange-500/80 text-white font-medium rounded-lg'>
          <span className='text-sm text-start'>
            {(() => {
              const deadlineDays = generalSettings?.deadLine ?? 0;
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
              const hour = deadlineDate.getHours().toString().padStart(2, '0');
              const minute = deadlineDate
                .getMinutes()
                .toString()
                .padStart(2, '0');

              return `ระบบจะจองที่ให้ท่านถึง ${day} ${month} ${year} (${hour}:${minute})`;
            })()}
          </span>
          <Button
            type='button'
            variant='default'
            className='text-sm text-start h-10 bg-white text-orange-600 hover:bg-orange-100 active:bg-orange-200 transform hover:scale-110 active:scale-95 transition-all duration-300 ease-in-out shadow-md hover:shadow-lg animate-pulsetext-sm animate-heartbeat'
            onClick={handlePayment}
          >
            ชำระเงิน
          </Button>
        </article>
      )}

      {(cartItem.orderStatus === 'pending' && cartItem.isPaymentSuccess) ||
      cartItem.orderStatus === 'success' ||
      cartItem.orderStatus === 'reject' ||
      cartItem.orderStatus === 'delete' ? (
        <article
          className={`flex flex-row items-center justify-between p-2 text-white font-medium rounded-lg ${
            cartItem.orderStatus === 'pending'
              ? 'bg-sky-500'
              : cartItem.orderStatus === 'success'
              ? 'bg-green-600'
              : 'bg-red-500'
          }`}
        >
          <span className='text-sm text-start'>สถานะรายการที่ {index + 1}</span>
          <span className='text-sm text-start'>
            {cartItem.orderStatus === 'pending'
              ? 'ชำระเงินแล้ว รอการตรวจสอบ'
              : cartItem.orderStatus === 'success'
              ? 'ผ่านการตรวจสอบ ชำระเงินเสร็จสิ้น'
              : 'คำสั่งซื้อถูกปฏิเสธ'}
          </span>
        </article>
      ) : null}
    </section>
  );
}
