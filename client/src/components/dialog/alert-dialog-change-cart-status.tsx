import { CircleAlert, Trash2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

import { CartItemType } from '@/types/user-type';

interface SlipCheckResult {
  status_check: string;
  country_check: string;
  name_check: string;
  bank_check: string;
  amount_check: string;
  num_check: string;
}

type OrderStatus = 'pending' | 'success' | 'reject' | 'delete';

interface AlertDialogChangeCartStatusProps {
  isOpen: boolean;
  onClose: () => void;
  cartItem: CartItemType;
  newOrderStatus: OrderStatus;
  handleChangeCartStatus: (
    orderStatus: OrderStatus,
    isHandleDialogConfirm: boolean,
  ) => Promise<void>;
  isCheckSlip: boolean;
  slipCheckResult: SlipCheckResult | null;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function AlertDialogChangeCartStatus({
  isOpen,
  onClose,
  cartItem,
  newOrderStatus,
  handleChangeCartStatus,
  isCheckSlip,
  slipCheckResult,
}: AlertDialogChangeCartStatusProps) {
  const router = useRouter();
  const [isChecked, setIsChecked] = React.useState(false);
  const [showWarning, setShowWarning] = React.useState(false);

  const getAlertMessage = (status: string) => {
    switch (status) {
      case 'success':
        return {
          title: 'คุณต้องการจองที่นั่งคำสั่งซื้อนี้หรือไม่?',
          description: (
            <>
              คำสั่งซื้อนี้ยังไม่มีข้อมูลการชำระเงิน <br />
              นักเรียนในคำสั่งซื้อนี้จะถูกยืนยันการได้เรียนในคอร์สที่ระบุไว้
              <br />
              <span className='text-red-500'>
                กรุณาทราบ:
                ไม่สามารถยกเลิกการจองที่นั่งคำสั่งซื้อได้หลังจากดำเนินการแล้ว
              </span>
            </>
          ),
          icon: <CircleAlert className='w-6 h-6 text-blue-500' />,
          buttonColor: 'bg-blue-500 hover:bg-blue-600',
        };
      case 'reject':
        return {
          title: 'คุณต้องการปฏิเสธคำสั่งซื้อนี้หรือไม่?',
          description: (
            <>
              การปฏิเสธคำสั่งซื้อนี้จะถือเป็นการยืนยันว่า
              <br />
              คำสั่งซื้อนั้นมีปัญหา เช่น โอนเงินผิด สมัครคอร์สผิด
              หรือกรอกข้อมูลไม่ถูกต้อง
              <br />
              นักเรียนในคำสั่งซื้อนี้จะถูกปฏิเสธการได้เรียนในคอร์สที่ระบุไว้
              <br />
              <span className='text-red-500'>
                กรุณาทราบ:
                ไม่สามารถยกเลิกการปฏิเสธคำสั่งซื้อได้หลังจากดำเนินการแล้ว
              </span>
            </>
          ),
          icon: <XCircle className='w-6 h-6 text-yellow-500' />,
          buttonColor: 'bg-yellow-500 hover:bg-yellow-600',
        };
      case 'delete':
        return {
          title: 'คุณต้องการลบคำสั่งซื้อนี้หรือไม่?',
          description: (
            <>
              การลบคำสั่งซื้อนี้จะถือเป็นการระบุว่า
              <br />
              คำสั่งซื้อที่ถูกปฏิเสธนี้ได้รับการจัดการเรียบร้อยแล้ว <br />
              เช่น การคืนเงิน หรือการดำเนินการอื่นที่เกี่ยวข้อง
              <br />
              <span className='text-red-500'>
                กรุณาทราบ: ไม่สามารถยกเลิกการลบคำสั่งซื้อได้หลังจากดำเนินการแล้ว
              </span>
            </>
          ),
          icon: <Trash2 className='w-6 h-6 text-red-500' />,
          buttonColor: 'bg-red-500 hover:bg-red-600',
        };
      default:
        return {
          title: 'ตรวจสอบสลิปไม่ผ่าน',
          description: 'ข้อมูลในสลิปไม่ตรงกับที่ระบบคาดไว้',
          icon: <XCircle className='w-6 h-6 text-red-500' />,
          buttonColor: 'bg-gray-500 hover:bg-gray-600',
        };
    }
  };

  const handleConfirmAction = async () => {
    if (
      !isChecked &&
      (newOrderStatus === 'success' ||
        newOrderStatus === 'reject' ||
        newOrderStatus === 'delete')
    ) {
      setShowWarning(true);
      return;
    }

    await handleChangeCartStatus(newOrderStatus, true);
    onClose();
  };

  const handleCheckSlipAction = async (
    newOrderStatus: 'success' | 'reject',
  ) => {
    if (!isChecked && newOrderStatus === 'reject') {
      setShowWarning(true);
      return;
    }

    await handleChangeCartStatus(newOrderStatus, true);
    onClose();
  };

  const { title, description, icon, buttonColor } =
    getAlertMessage(newOrderStatus);

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className='w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl p-4 sm:p-6 rounded-lg shadow-lg bg-white dark:bg-gray-900 overflow-y-auto transition-all duration-300'>
        <AlertDialogHeader className='text-center sm:text-center'>
          <AlertDialogTitle className='flex items-center justify-center text-lg font-bold gap-2'>
            {icon}
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className='text-gray-600 dark:text-gray-300 text-sm'>
            {description}
          </AlertDialogDescription>
          <article className='space-y-2'>
            {/* SLIP DETAIL */}
            {isCheckSlip && slipCheckResult && (
              <section className='bg-red-50 border border-red-200 rounded-xl p-4'>
                <h3 className='font-semibold text-red-600 text-base mb-3'>
                  🧾 รายละเอียดการตรวจสอบสลิป
                </h3>
                <article className='w-full flex justify-center'>
                  <ul className='space-y-2'>
                    {[
                      { label: slipCheckResult.status_check },
                      { label: slipCheckResult.country_check },
                      { label: slipCheckResult.bank_check },
                      { label: slipCheckResult.num_check },
                      { label: slipCheckResult.name_check },
                      { label: slipCheckResult.amount_check },
                    ].map((item, idx) => {
                      const isPass = (item.label ?? '').includes('✅');
                      return (
                        <li key={idx} className='flex items-center text-sm'>
                          <span
                            className={`text-lg w-6 text-center shrink-0 ${
                              isPass ? 'text-green-600' : 'text-red-500'
                            }`}
                          >
                            {isPass ? '✅' : '❌'}
                          </span>
                          <span className='text-gray-800'>
                            {(item.label ?? '').replace(/[✅❌]/g, '').trim()}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              </section>
            )}

            {/* STUDENT DETAIL */}
            {(newOrderStatus === 'success' || newOrderStatus === 'reject') && (
              <>
                <h3
                  className={`font-semibold text-nowrap mt-2 ${
                    newOrderStatus === 'success'
                      ? 'text-blue-500'
                      : 'text-yellow-500'
                  }`}
                >
                  {newOrderStatus === 'success' &&
                    'รายชื่อนักเรียนที่ถูกยืนยันการได้เรียน'}
                  {newOrderStatus === 'reject' &&
                    'รายชื่อนักเรียนที่ถูกปฏิเสธการได้เรียน'}
                </h3>
                <ul className='space-y-2 overflow-y-auto max-h-[50vh] cursor-pointer'>
                  {cartItem.student.map((student, index) => (
                    <li
                      key={index}
                      className='flex justify-between p-4 py-2 w-full h-fit rounded-xl shadow-md text-black dark:text-white bg-slate-200/50 dark:bg-slate-800/50  hover:bg-gray-200 dark:hover:bg-gray-300'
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
                      <span className='break-words whitespace-pre-wrap'>
                        {student.status === 'confirm'
                          ? '✅'
                          : student.status === 'reject'
                          ? '❌'
                          : student.status === 'pending'
                          ? '⏳'
                          : '👦🏻'}{' '}
                        {student.name}
                        <span className='text-xs text-gray-500'>
                          {' '}
                          ({student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'})
                        </span>
                      </span>
                      <span className='break-words whitespace-pre-wrap'>
                        📚 {student.course_name}
                        <span className='text-xs text-gray-500'>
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
                    </li>
                  ))}
                </ul>
              </>
            )}
          </article>

          {/* COURSE DETAIL */}
          <hr className='my-2' />
          <section className='flex justify-between'>
            <span className='font-semibold'>จำนวนคอร์ส:</span>
            <span>
              {parseFloat(
                Math.trunc(cartItem.numberOfCourse).toFixed(0),
              ).toLocaleString()}
            </span>
          </section>
          <section className='flex justify-between'>
            <span className='font-semibold'>ยอดรวมการชำระเงิน:</span>
            <span>
              {parseFloat(
                Math.trunc(cartItem.needToPay).toFixed(0),
              ).toLocaleString()}{' '}
              บาท
            </span>
          </section>

          {/* CHECKBOX */}
          {(newOrderStatus === 'success' ||
            newOrderStatus === 'reject' ||
            newOrderStatus === 'delete' ||
            isCheckSlip) && (
            <section className='flex flex-col cursor-pointer'>
              <label className='flex mt-4 items-center ml-auto'>
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={(checked) => setIsChecked(checked === true)}
                  className='mr-2'
                />
                <span className='text-sm'>
                  {newOrderStatus === 'success' &&
                    'ยืนยันการจองที่นั่งคำสั่งซื้อนี้'}
                  {(newOrderStatus === 'reject' || isCheckSlip) &&
                    'ยืนยันการปฏิเสธคำสั่งซื้อนี้'}
                  {newOrderStatus === 'delete' && 'ยืนยันการลบคำสั่งซื้อนี้'}
                </span>
              </label>
              {(isCheckSlip ||
                newOrderStatus === 'success' ||
                newOrderStatus === 'reject' ||
                newOrderStatus === 'delete') && (
                <span className='text-xs text-red-500 text-end'>
                  ไม่สามารถแก้ไขสถานะตะกร้าได้ภายหลัง
                </span>
              )}
            </section>
          )}
          {showWarning && (
            <section className='mt-2 text-right text-red-500 text-sm ml-auto underline'>
              {newOrderStatus === 'success' &&
                'กรุณายืนยันการจองที่นั่งคำสั่งซื้อนี้'}
              {(newOrderStatus === 'reject' || isCheckSlip) &&
                'กรุณายืนยันการปฏิเสธคำสั่งซื้อนี้ก่อน'}
              {newOrderStatus === 'delete' && 'กรุณายืนยันการลบคำสั่งซื้อนี้'}
            </section>
          )}
        </AlertDialogHeader>

        {/* BUTTON ACTION */}
        <AlertDialogFooter className='flex justify-center gap-4'>
          {isCheckSlip ? (
            <>
              <Button
                className='px-4 py-2 text-white font-semibold rounded-lg transition bg-yellow-500 hover:bg-yellow-600'
                onClick={async () => await handleCheckSlipAction('reject')}
              >
                ปฏิเสธ
              </Button>
            </>
          ) : (
            <Button
              className={`px-4 py-2 text-white font-semibold rounded-lg transition ${buttonColor}`}
              onClick={handleConfirmAction}
            >
              {newOrderStatus === 'reject'
                ? 'ปฏิเสธ'
                : newOrderStatus === 'delete'
                ? 'ลบ'
                : newOrderStatus === 'success' && 'จองที่นั่ง'}
            </Button>
          )}

          <AlertDialogCancel
            className='px-4 py-2 text-gray-600 bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition'
            onClick={onClose}
          >
            {isCheckSlip ? 'ออก' : 'ยกเลิก'}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
