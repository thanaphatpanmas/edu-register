'use client';

import * as React from 'react';

import useAx from '@/hooks/use-ax';

import { CartFilter } from '@/components/cart/cart-filter';
import { CartItem } from '@/components/cart/cart-item';
import Loading from '@/components/loading';
import ArrowLink from '@/components/ui/links/ArrowLink';

import { getUsers } from '@/app/api/cart/route';
import { getAdminSetting } from '@/app/api/settings/route';

import { AdminType } from '@/types/admin-type';
import { CartItemType, UserType } from '@/types/user-type';

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

// !UPDATE ถ้ากด Check slip ครั้งที่สองจะแจ้งเตือนว่าคุณได้ทำการ Check slip นี้ไปแล้วก็หน้าคุณต้องการจะ Check slip นี้ซ้ำอีกครั้งหรือไม่ (OPTINAL)

export default function CartPage() {
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [orderStatusFilter, setOrderStatusFilter] =
    React.useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] =
    React.useState<string>('all');
  const [localUsersData, setLocalUsersData] = React.useState<UserType[] | null>(
    null,
  );
  const isFirstLoad = React.useRef(true);
  const deferredSearch = React.useDeferredValue(searchTerm);

  const { data: usersData, isLoading: isLoadingUsers } =
    useAx<UserType[]>(getUsers);

  const {
    data: settingsData,
    isLoading: isLoadingSettings,
    refetch: refetchSettings,
  } = useAx<AdminType>(getAdminSetting);

  React.useEffect(() => {
    if (usersData && !localUsersData) {
      setLocalUsersData(usersData); // ใช้ usersData ครั้งแรกเพื่อ init
    }
  }, [usersData, localUsersData]);

  const filterCartItem = (
    cartItem: CartItemType,
    orderStatusFilter: string,
    paymentStatusFilter: string,
  ): boolean => {
    const paymentStatus = cartItem.isPaymentSuccess ? 'payment' : 'non-payment';
    const orderStatus = cartItem.orderStatus ?? 'pending';

    if (paymentStatusFilter !== 'all' && paymentStatus !== paymentStatusFilter)
      return false;

    if (orderStatusFilter === 'success') {
      return (
        orderStatus === 'success' &&
        cartItem.isPaymentSuccess &&
        !!cartItem.paymentImage
      );
    }

    if (orderStatusFilter === 'reserve') {
      return (
        orderStatus === 'success' &&
        cartItem.isPaymentSuccess &&
        !cartItem.paymentImage
      );
    }

    if (orderStatusFilter !== 'all' && orderStatus !== orderStatusFilter)
      return false;

    return true;
  };

  const filteredCartData = React.useMemo(() => {
    if (!localUsersData) return [];

    return localUsersData
      .filter((user) =>
        deferredSearch
          ? (user.line_name ?? '')
              .toLowerCase()
              .includes(deferredSearch.toLowerCase())
          : true,
      )
      .map((user) => {
        const filteredCart = user.cart
          .filter((item) =>
            filterCartItem(item, orderStatusFilter, paymentStatusFilter),
          )
          .map((item) => ({
            ...item,
            line_name: user.line_name ?? '',
            address: user.address ?? '',
            userId: user._id,
          }));

        return filteredCart.length > 0 ? { ...user, cart: filteredCart } : null;
      })
      .filter(Boolean) as UserType[];
  }, [localUsersData, deferredSearch, paymentStatusFilter, orderStatusFilter]);

  const handleUpdateUserData = (updatedUser: UserType) => {
    setLocalUsersData((prev) => {
      if (!prev) return prev;

      const updated = prev.map((user) =>
        user._id === updatedUser._id ? { ...updatedUser } : user,
      );

      return updated;
    });
  };

  React.useEffect(() => {
    if (!isLoadingUsers && isFirstLoad.current) {
      isFirstLoad.current = false;
    }
  }, [isLoadingUsers, isLoadingSettings]);

  if (isFirstLoad.current && (isLoadingUsers || isLoadingSettings)) {
    return <Loading />;
  }

  if (
    !isFirstLoad.current &&
    !isLoadingUsers &&
    !isLoadingSettings &&
    (!usersData || usersData.length === 0)
  ) {
    return (
      <main className='flex min-h-screen flex-col items-center justify-center text-center'>
        <h1 className='text-center text-4xl text-red-500'>
          ยังไม่มีตะกร้าในขณะนี้
        </h1>
        <ArrowLink direction='left' className='mt-6' href='/course'>
          กลับไปที่หน้าหลัก
        </ArrowLink>
      </main>
    );
  }

  return (
    <main className='grid auto-rows-min gap-6 pt-0 p-6 grid-cols-1 w-full h-fit items-center'>
      <h1 className='flex justify-between items-center text-4xl font-bold text-gray-800 dark:text-white'>
        การจัดการตะกร้า
      </h1>

      <CartFilter
        searchTerm={deferredSearch}
        setSearchTerm={setSearchTerm}
        orderStatusFilter={orderStatusFilter}
        setOrderStatusFilter={setOrderStatusFilter}
        paymentStatusFilter={paymentStatusFilter}
        setPaymentStatusFilter={setPaymentStatusFilter}
      />

      {(orderStatusFilter !== 'all' || paymentStatusFilter !== 'all') &&
      filteredCartData.length === 0 ? (
        <h1 className='mt-20 text-center text-4xl text-red-500'>
          ไม่พบตระกร้าตรงกับเงื่อนไข
        </h1>
      ) : (
        <>
          {filteredCartData.map((user, index) => (
            <section
              key={index}
              className='grid auto-rows-min gap-3 grid-cols-1 p-4 dark:shadow-lg shadow-[5px_5px_0px_0px_rgba(10,127,191)] rounded-xl bg-slate-100/50 dark:bg-slate-800/50'
            >
              <article className='flex items-center gap-5'>
                <h1 className='ml-2 text-3xl font-bold'>{user.line_name}</h1>
              </article>

              {settingsData &&
                user.cart.map((cartItem, itemIndex) => (
                  <CartItem
                    key={itemIndex}
                    cartItem={cartItem}
                    settings={settingsData}
                    refetch={refetchSettings}
                    onUserUpdate={handleUpdateUserData}
                  />
                ))}

              <footer className='font-bold flex gap-4 w-full h-fit items-center'>
                <span className='text-xl ml-2 mr-auto'>สรุปรวม</span>
                {user.discount !== 0 && (
                  <span className='text-xl ml-auto'>
                    ส่วนลด{' '}
                    {parseFloat(
                      Math.trunc(user.discount).toFixed(0),
                    ).toLocaleString()}{' '}
                    %
                  </span>
                )}
                <span className='text-xl'>
                  หนังสือ{' '}
                  {parseFloat(
                    Math.trunc(user.totalBookCost).toFixed(0),
                  ).toLocaleString()}
                </span>
                <span className='text-xl'>
                  รวม{' '}
                  {parseFloat(
                    Math.trunc(user.totalCost).toFixed(0),
                  ).toLocaleString()}
                </span>
              </footer>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
