import { ShoppingCart } from 'lucide-react';

import useAx from '@/hooks/use-ax';

import { CartItem } from '@/components/cart/cart-item';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { getAdminSetting } from '@/app/api/settings/route';

import { AdminType } from '@/types/admin-type';
import { CartItemType } from '@/types/user-type';

interface DialogCartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItem: CartItemType | null;
  refetch: () => void;
  fetchCartItem: () => void;
}

export function DialogCart({
  isOpen,
  onClose,
  cartItem,
  refetch,
  fetchCartItem,
}: DialogCartProps) {
  const { data: settingsData } = useAx<AdminType>(getAdminSetting);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='w-full max-w-4xl'>
        <DialogHeader>
          <DialogTitle className='flex text-2xl items-center gap-1 text-blue-500'>
            <ShoppingCart /> ตะกร้า
            <br />
          </DialogTitle>
          <div className='flex items-center justify-center'>
            {' '}
            <h2> {cartItem?.line_name} </h2>
          </div>
        </DialogHeader>

        <DialogDescription className='sr-only'></DialogDescription>
        <section className=' max-h-[80vh] overflow-y-auto'>
          {!cartItem ? (
            <section className='flex flex-col'>
              <span className='mb-6 text-center text-gray-500'>
                ไม่พบข้อมูลตะกร้าของนักเรียนคนนี้
              </span>
              <DialogDescription className='ml-auto'>
                หมายเหตุ: หากต้องการทราบรายละเอียดเพิ่มเติม กรุณาติดต่อผู้พัฒนา
              </DialogDescription>
            </section>
          ) : (
            settingsData && (
              <CartItem
                cartItem={cartItem}
                refetch={refetch}
                settings={settingsData}
                onUserUpdate={() => fetchCartItem()}
              />
            )
          )}
        </section>
      </DialogContent>
    </Dialog>
  );
}
