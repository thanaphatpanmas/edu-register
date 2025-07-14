'use client';

import liff from '@line/liff';
import Cookies from 'js-cookie';
import { Info } from 'lucide-react';
import { ShoppingCart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import logger from '@/lib/logger';
import useAx from '@/hooks/use-ax';
import { useToast } from '@/hooks/use-toast';

import { CartItem } from '@/components/cart/cart-item';
import EmptyCart from '@/components/cart/empty-cart';
import RegistrationClosed from '@/components/cart/registration-closed';
import { DialogAddress } from '@/components/dialog/dialog-address';
import { DialogDeleteCart } from '@/components/dialog/dialog-delete-cart';
import { DrawerCartDetail } from '@/components/drawer/drawer-cart-detail';
import Loading from '@/components/loading';
import { AddressDisplay } from '@/components/register/address-display';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

import {
  deleteUserCart,
  getUserCart,
  sendPaymentMessage,
  updateUserAddress,
} from '@/app/api/cart/route';
import { getGeneralSettings } from '@/app/api/register/route';

import { Address } from '@/types/register-page';
import { GeneralSettings } from '@/types/register-page';
import { StudentType } from '@/types/student-type';
import { CartItemType, CartType, filteredStudent } from '@/types/user-type';

type AddressState = Address | 'รับเอง' | null;

export default function CartPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [address, setAddress] = useState<AddressState | null>(null);
  const [selectedCartItem, setSelectedCartItem] = useState<CartItemType | null>(
    null,
  );
  const [isDialogAddressOpen, setIsDialogAddressOpen] = useState(false);
  const [isDrawerCartDetailOpen, setIsDrawerCartDetailOpen] = useState(false);
  const [isDialogDeleteCartOpen, setIsDialogDeleteCartOpen] = useState(false);

  // !IF DON'T HAVE MIDDLEWARE
  // const userId = useMemo(() => Cookies.get('userId'), []);

  // useEffect(() => {
  //   if (!userId) {
  //     router.push('/');
  //     return;
  //   }
  // }, [userId, router]);

  // const fetchUserCart = useCallback(() => {
  //   if (!userId) throw new Error('userId is required');
  //   return getUserCart(userId);
  // }, [userId]);

  const userId = useMemo(() => Cookies.get('userId') ?? null, []);

  const fetchUserCart = useCallback(() => {
    if (!userId) return Promise.reject(new Error('User ID is required'));
    return getUserCart(userId);
  }, [userId]);
  const { data: userData, isLoading: isUserCartLoading } =
    useAx<CartType>(fetchUserCart);
  const { data: generalSettings, isLoading: isSettingLoading } =
    useAx<GeneralSettings>(getGeneralSettings);

  const user = useMemo<CartType | null>(() => userData ?? null, [userData]);

  const registrationType = useMemo(() => {
    if (
      !generalSettings ||
      !generalSettings.first_start ||
      !generalSettings.first_end ||
      !generalSettings.second_start ||
      !generalSettings.second_end
    ) {
      return 'ปิดรับสมัคร';
    }

    const now = new Date();
    const fStart = new Date(generalSettings.first_start);
    const fEnd = new Date(generalSettings.first_end);
    const sStart = new Date(generalSettings.second_start);
    const sEnd = new Date(generalSettings.second_end);

    if (now >= fStart && now <= fEnd) return 'นักเรียนเก่า';
    if (now >= sStart && now <= sEnd) return 'นักเรียนใหม่';
    return 'ปิดรับสมัคร';
  }, [generalSettings]);

  const parseAddress = (addressStr: string): Address | 'รับเอง' | null => {
    if (!addressStr || addressStr.trim() === '') return null;
    if (addressStr.trim() === 'รับเอง') return 'รับเอง';

    try {
      const parsed = JSON.parse(addressStr);
      return {
        recipient: parsed.recipient || '',
        phone: parsed.phone || '',
        province: parsed.province || '',
        fullAddress: parsed.fullAddress || '',
        postalCode: parsed.postalCode || '',
      };
    } catch (e) {
      logger({ object: e }, '[CartPage] parseAddress');
      return null;
    }
  };

  const filterDuplicateStudents = (
    students: StudentType[],
  ): filteredStudent[] => {
    const uniqueStudentsMap = new Map<string, filteredStudent>();
    students.forEach((student) => {
      const key = student.name;
      const existingStudent = uniqueStudentsMap.get(key);

      if (existingStudent) {
        existingStudent.courses.push({
          course_id: student.course_id,
          teacher: student.teacher,
          priceBeforeDiscount: student.priceBeforeDiscount,
        });
      } else {
        uniqueStudentsMap.set(key, {
          ...student,
          courses: [
            {
              course_id: student.course_id,
              teacher: student.teacher,
              priceBeforeDiscount: student.priceBeforeDiscount,
            },
          ],
        });
      }
    });

    return Array.from(uniqueStudentsMap.values());
  };

  const handleSaveAddress = async (newAddress: Address) => {
    setAddress(newAddress);
    try {
      if (userId) {
        await updateUserAddress(JSON.stringify(newAddress), userId);
      } else {
        throw new Error('User ID is required');
      }
      logger('ที่อยู่ถูกอัปเดตสำเร็จ');
      toast({
        title: '✅สำเร็จ!',
        description: 'ที่อยู่ของคุณได้รับการอัปเดตเรียบร้อยแล้ว',
        variant: 'default',
      });
    } catch (error) {
      logger({ object: error }, '[CartPage] handleSaveAddress');
      toast({
        title: '❌ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการอัปเดตที่อยู่ กรุณาลองใหม่อีกครั้ง',
        variant: 'destructive',
      });
    }
    setIsDialogAddressOpen(false);
  };

  const handleDeleteCart = async () => {
    try {
      if (userId) {
        await deleteUserCart(userId);
      } else {
        throw new Error('User ID is required');
      }
      window.location.reload();
    } catch (error) {
      logger({ object: error }, '[CartPage] handleDeleteCart');
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เกิดข้อผิดพลาดในการลบตะกร้า กรุณาลองใหม่อีกครั้ง',
        variant: 'destructive',
      });
    }
  };

  const handlePayment = async () => {
    try {
      const response = await sendPaymentMessage(userId || '');

      if (!response.success) {
        toast({
          title: 'ข้อผิดพลาด',
          description: 'ส่งข้อความชำระเงินไม่สำเร็จ!',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: '✅สำเร็จ',
        description: 'ส่งข้อความชำระเงินเรียบร้อยแล้ว!',
        variant: 'default',
      });

      liff.closeWindow();
    } catch (error: unknown) {
      let errorMessage = 'เกิดข้อผิดพลาดขณะส่งข้อความชำระเงิน โปรดลองอีกครั้ง';

      if (error instanceof Error) {
        errorMessage = `เกิดข้อผิดพลาด: ${error.message}`;
      }

      toast({
        title: 'ข้อผิดพลาด',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    const parsed = parseAddress(userData?.user.address || '');
    if (parsed) setAddress(parsed);
  }, [userData?.user.address]);

  if (isUserCartLoading || isSettingLoading) return <Loading />;

  if (
    !isUserCartLoading &&
    !isSettingLoading &&
    !user &&
    registrationType === 'ปิดรับสมัคร'
  ) {
    return <RegistrationClosed />;
  }

  if (
    !isUserCartLoading &&
    !isSettingLoading &&
    !user &&
    (registrationType === 'นักเรียนเก่า' || registrationType === 'นักเรียนใหม่')
  ) {
    return <EmptyCart />;
  }

  return (
    <>
      <main className='min-h-screen w-full max-w-md mx-auto px-6 py-6 flex flex-col space-y-5 items-center container bg-white text-gray-800 text-center'>
        {/* SECTION ADDRESS */}
        <AddressDisplay
          address={address}
          onAddAddress={() => setIsDialogAddressOpen(true)}
          onEditAddress={() => setIsDialogAddressOpen(true)}
        />
        <Separator className='bg-gray-300' />

        {/* SECTION CART */}
        <section className='flex flex-col space-y-3 w-full'>
          <header className='flex justify-between items-center'>
            {' '}
            <Label className='font-medium text-md flex items-center justify-center text-gray-700'>
              <ShoppingCart className='w-4 h-4 mr-1' />
              รายการตะกร้า
            </Label>
            {registrationType !== 'ปิดรับสมัคร' ? (
              <Button
                onClick={() => router.push('/register')}
                className='bg-green-500 hover:bg-green-600 w-fit h-fit'
              >
                ลงทะเบียนเพิ่ม
              </Button>
            ) : (
              <span className='font-medium text-md text-red-500'>
                ไม่อยู่ในช่วงเวลาการรับสมัคร
              </span>
            )}
          </header>

          {user?.cart?.map((cartItem, index) => (
            <CartItem
              key={index}
              generalSettings={generalSettings}
              cartItem={cartItem}
              index={index}
              filterDuplicateStudents={filterDuplicateStudents}
              handlePayment={handlePayment}
              setSelectedCartItem={setSelectedCartItem}
              setIsDrawerCartDetailOpen={setIsDrawerCartDetailOpen}
              setIsDialogDeleteCartOpen={setIsDialogDeleteCartOpen}
            />
          ))}
        </section>
        <footer className='mt-4 flex items-center text-start text-amber-500 space-x-2 text-sm'>
          <Info className='h-5 w-5' />
          <div>
            <p>หากพบปัญหา กรุณาติดต่อเบอร์ 066-070-0536</p>
            <p>หรือ 081-663-6141</p>
          </div>
        </footer>
      </main>

      {/* DIALOG & DRAWER */}
      <DialogAddress
        isOpen={isDialogAddressOpen}
        onClose={() => setIsDialogAddressOpen(false)}
        onSave={handleSaveAddress}
        initialData={address}
      />

      <DialogDeleteCart
        isOpen={isDialogDeleteCartOpen}
        onClose={() => setIsDialogDeleteCartOpen(false)}
        onDeleteConfirm={handleDeleteCart}
      />

      {selectedCartItem && (
        <DrawerCartDetail
          isOpen={isDrawerCartDetailOpen}
          onClose={() => setIsDrawerCartDetailOpen(false)}
          cartItem={selectedCartItem}
        />
      )}
    </>
  );
}
