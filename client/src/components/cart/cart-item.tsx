import * as React from 'react';

import { toast } from '@/hooks/use-toast';

import { CartItemActions } from '@/components/cart/cart-item-actions';
import { CartItemDetail } from '@/components/cart/cart-item-detail';
import { AlertDialogChangeCartStatus } from '@/components/dialog/alert-dialog-change-cart-status';
import { DialogSlipTotal } from '@/components/dialog/dialog-slip-total';

import { changeCartStatus, checkSlipCart } from '@/app/api/cart/route';

import { AdminType } from '@/types/admin-type';
import { CartItemType, UserType } from '@/types/user-type';

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

type CartItemProps = {
  cartItem: CartItemType;
  settings: AdminType;
  refetch: () => void;
  onUserUpdate: (updatedItem: UserType) => void;
};

export function CartItem({
  cartItem,
  settings,
  refetch,
  onUserUpdate,
}: CartItemProps) {
  const [slipCheckResult, setSlipCheckResult] = React.useState(null);
  const [isCheckSlip, setIsCheckSlip] = React.useState(false);
  const [
    isAlertDialogChangeCartStatusOpen,
    setIsAlertDialogChangeCartStatusOpen,
  ] = React.useState(false);
  const [isDialogSlipTotalOpen, setIsDialogSlipTotalOpen] =
    React.useState(false);
  const [newOrderStatus, setNewOrderStatus] = React.useState<
    'pending' | 'success' | 'reject' | 'delete' | ''
  >('');

  const getStatusClass = () => {
    const { orderStatus, isPaymentSuccess, paymentImage } = cartItem;

    if (orderStatus === 'success' && isPaymentSuccess) {
      if (paymentImage) {
        return 'bg-green-200 border-green-500 shadow-md dark:bg-green-800 dark:border-green-700';
      } else {
        return 'bg-blue-100 border-blue-500 dark:bg-blue-800 dark:border-blue-700';
      }
    }

    if (orderStatus === 'reject') {
      return 'bg-yellow-200 border-yellow-500 dark:bg-yellow-800 dark:border-yellow-700';
    }

    if (orderStatus === 'delete') {
      return 'bg-red-200 border-red-500 shadow-md dark:bg-red-800 dark:border-red-700';
    }

    if (orderStatus === 'pending') {
      return 'bg-slate-100 dark:bg-slate-700 border-gray-300 dark:border-gray-600';
    }

    return '';
  };

  const handleCheckSlip = async () => {
    if (!cartItem.paymentImage) return;

    try {
      const result = await checkSlipCart(cartItem.paymentImage);

      if (result.is_success) {
        await handleChangeCartStatus('success', true);
        toast({
          title: 'ตรวจสอบสลิปสำเร็จ',
          description: 'สลิปการชำระเงินถูกต้อง ยืนยันตระกร้าเสร็จเรียบร้อย',
        });
      } else {
        setSlipCheckResult(result);
        setIsCheckSlip(true);
        setNewOrderStatus('pending');
        setIsAlertDialogChangeCartStatusOpen(true);
      }
    } catch (error) {
      toast({
        title: 'เกิดข้อผิดพลาดในการตรวจสอบสลิป!',
        description: 'เกิดข้อผิดพลาดในการตรวจสอบข้อมูลสลิป กรุณาลองใหม่',
        variant: 'destructive',
      });
    }
  };

  const shouldConfirmManually = (
    newOrderStatus: 'pending' | 'success' | 'reject' | 'delete',
  ): boolean => {
    const { orderStatus, isPaymentSuccess } = cartItem;

    return (
      (newOrderStatus === 'success' &&
        orderStatus === 'pending' &&
        !isPaymentSuccess) ||
      (newOrderStatus === 'reject' &&
        orderStatus === 'pending' &&
        isPaymentSuccess) ||
      (newOrderStatus === 'delete' &&
        orderStatus === 'reject' &&
        isPaymentSuccess)
    );
  };

  const handleChangeCartStatus = async (
    newOrderStatus: 'pending' | 'success' | 'reject' | 'delete',
    isHandleDialogConfirm: boolean,
  ) => {
    if (shouldConfirmManually(newOrderStatus) && !isHandleDialogConfirm) {
      setIsCheckSlip(false);
      setNewOrderStatus(newOrderStatus);
      setIsAlertDialogChangeCartStatusOpen(true);
      return;
    }

    try {
      const response = await changeCartStatus(
        cartItem.userId,
        cartItem.rejectedAt,
        cartItem.paymentImage,
        newOrderStatus,
      );
      if (response && refetch) {
        onUserUpdate(response);
        refetch();
      }
    } catch (error) {
      toast({
        title: 'เกิดข้อผิดพลาดในการอัปเดตสถานะ!',
        description: 'ไม่สามารถอัปเดตสถานะได้ กรุณาลองใหม่',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <section
        className={`grid auto-rows-min gap-4 grid-cols-1 w-full h-fit p-4 rounded-xl 
      ${getStatusClass()}`}
      >
        <CartItemDetail
          cartItem={cartItem}
          settings={settings}
          setIsDialogSlipTotalOpen={setIsDialogSlipTotalOpen}
        />

        <CartItemActions
          cartItem={cartItem}
          handleChangeCartStatus={handleChangeCartStatus}
          handleCheckSlip={handleCheckSlip}
        />
      </section>

      {/* DIALOG & ALERT DIALOG */}
      {isAlertDialogChangeCartStatusOpen && newOrderStatus && (
        <AlertDialogChangeCartStatus
          isOpen={isAlertDialogChangeCartStatusOpen}
          onClose={() => setIsAlertDialogChangeCartStatusOpen(false)}
          cartItem={cartItem}
          newOrderStatus={newOrderStatus}
          handleChangeCartStatus={handleChangeCartStatus}
          isCheckSlip={isCheckSlip}
          slipCheckResult={slipCheckResult}
        />
      )}

      {isDialogSlipTotalOpen && (
        <DialogSlipTotal
          isOpen={isDialogSlipTotalOpen}
          onClose={() => setIsDialogSlipTotalOpen(false)}
          cartItem={cartItem}
        />
      )}
    </>
  );
}
