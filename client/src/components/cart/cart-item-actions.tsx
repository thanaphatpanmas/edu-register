import { Button } from '@/components/ui/button';

import { CartItemType } from '@/types/user-type';

type CartItemActionsProps = {
  cartItem: CartItemType;
  handleChangeCartStatus: (
    newOrderStatus: 'pending' | 'success' | 'reject' | 'delete',
    isHandleDialogConfirm: boolean,
  ) => Promise<void>;
  handleCheckSlip: () => Promise<void>;
};

export function CartItemActions({
  cartItem,
  handleChangeCartStatus,
  handleCheckSlip,
}: CartItemActionsProps) {
  return (
    <section className='mt-auto flex gap-2 items-center w-full h-fit'>
      {cartItem.orderStatus === 'reject' && (
        <Button
          className='ml-auto font-bold md:text-xl text-white bg-red-500 hover:bg-red-600 w-fit h-fit'
          onClick={() => handleChangeCartStatus('delete', false)}
        >
          ลบตระกร้า
        </Button>
      )}

      {cartItem.orderStatus === 'pending' && cartItem.isPaymentSuccess && (
        <>
          <Button
            className='font-bold md:text-xl text-white bg-yellow-500 hover:bg-yellow-600 w-fit h-fit'
            onClick={() => handleChangeCartStatus('reject', false)}
          >
            ปฏิเสธการสั่งซื้อ
          </Button>
          <Button
            className='ml-auto font-bold md:text-xl text-blue-600 hover:text-blue-700 bg-white hover:bg-gray-200 w-fit h-fit'
            onClick={() => handleCheckSlip()}
          >
            เช็คสลิป
          </Button>
        </>
      )}

      {cartItem.orderStatus === 'pending' &&
        !cartItem.isPaymentSuccess &&
        !cartItem.paymentImage && (
          <Button
            className={`${
              !cartItem.isPaymentSuccess && 'ml-auto'
            } font-bold md:text-xl text-white bg-blue-500 hover:bg-blue-600 w-fit h-fit`}
            onClick={() => handleChangeCartStatus('success', false)}
          >
            จองที่นั่ง
          </Button>
        )}

      {cartItem.orderStatus === 'pending' &&
        cartItem.isPaymentSuccess &&
        cartItem.paymentImage && (
          <Button
            className={`${
              !cartItem.isPaymentSuccess && 'ml-auto'
            } font-bold md:text-xl text-white bg-green-600 hover:bg-green-700 w-fit h-fit`}
            onClick={() => handleChangeCartStatus('success', false)}
          >
            ยืนยันบิล
          </Button>
        )}

      {cartItem.orderStatus === 'success' &&
        cartItem.isPaymentSuccess &&
        cartItem.paymentImage && (
          <Button
            className='ml-auto font-bold md:text-xl text-white bg-red-600 hover:bg-red-700 w-fit h-fit'
            onClick={() => handleChangeCartStatus('pending', false)}
          >
            ยกเลิกยืนยันบิล
          </Button>
        )}
    </section>
  );
}
