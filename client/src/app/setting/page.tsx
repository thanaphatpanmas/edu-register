'use client';

import {
  BadgeDollarSign,
  BookOpen,
  ChevronsRight,
  Info,
  Landmark,
  Percent,
  Star,
  TicketPercent,
  Truck,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import logger from '@/lib/logger';
import useAx from '@/hooks/use-ax';
import { useToast } from '@/hooks/use-toast';

import Loading from '@/components/loading';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  deleteAllData,
  getAdminSetting,
  getPaymentImage,
  updateBankAccount,
  updateBookPrice,
  updateDateRound,
  updateDeadLine,
  updateDiscount,
  updateSendingPrice,
  uploadPaymentImage,
} from '@/app/api/settings/route';
import { bankList } from '@/constant/bankList';

export default function SettingPage() {
  const { toast } = useToast();
  const [image, setImage] = useState('');
  const [file, setFile] = useState<File | undefined>(undefined);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [registrationType, setRegistrationType] = useState('ปิดรับสมัคร');
  const [settings, setSettings] = useState({
    first_start: '',
    first_end: '',
    second_start: '',
    second_end: '',
    bookPrice: 0,
    sendingPrice: 0,
    discount2: 0,
    discount3: 0,
    deadLine: 0,
    BanK_account_name: '',
    BanK_account_number: '',
    Bank_Code: '',
  });

  const { data: adminSetting, isLoading, refetch } = useAx(getAdminSetting);
  const {
    data: paymentImage,
    isLoading: isImageLoading,
    refetch: refetchImage,
  } = useAx(getPaymentImage);

  const toDatetimeLocal = (date: Date) => {
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 16);
  };

  const filterDateSetting = (
    date: string | undefined | null,
    type: 'open' | 'close',
  ) => {
    if (!date || isNaN(new Date(date).getTime())) {
      const now = new Date();
      if (type === 'open') {
        now.setHours(12, 0, 0, 0);
      } else {
        now.setHours(19, 0, 0, 0);
      }
      return toDatetimeLocal(now);
    }

    return toDatetimeLocal(new Date(date));
  };

  const selectedBank = bankList.find(
    (bank) => bank.code === adminSetting?.Bank_Code,
  );

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    setFile(selectedFile);

    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleImageUploadClick = async () => {
    if (file) {
      try {
        const response = await uploadPaymentImage(file);
        if (response) {
          refetchImage();
        }
        toast({
          title: 'สำเร็จ✅',
          description: `อัปเดตข้อมูล QR Payment สำเร็จ`,
        });
      } catch (error) {
        logger({ object: error }, '[SettingPage] handleImageUploadClick');
      }
    }
  };

  const handleDeleteSeason = async () => {
    try {
      const response = await deleteAllData();
      refetch();
      if (response) {
        toast({
          title: 'สำเร็จ✅',
          description: `ล้างข้อมูลรอบปัจจุปันสำเร็จ`,
        });
      }
    } catch (error) {
      logger({ object: error }, '[API] deleteAll');
    }
  };

  const handleUpdateBookPrice = async () => {
    if (isRegistrationOpen) {
      toast({
        title: 'ไม่สามารถแก้ไขได้❌',
        description: 'ไม่สามารถแก้ไขราคาหนังสือได้ในระหว่างรอบการเปิดรับสมัคร',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateBookPrice(settings);
      refetch();
      toast({
        title: 'สำเร็จ✅',
        description: `อัปเดตข้อมูลสำเร็จ ราคาหนังสือ: ${settings.bookPrice}`,
      });
    } catch (error) {
      logger({ object: error }, '[SettingPage] handleUpdateBookPrice');
    }
  };

  const handleUpdateSendingPrice = async () => {
    if (isRegistrationOpen) {
      toast({
        title: 'ไม่สามารถแก้ไขได้❌',
        description: 'ไม่สามารถแก้ไขค่าจัดส่งได้ในระหว่างรอบการเปิดรับสมัคร',
        variant: 'destructive',
      });
      return;
    }

    if (
      settings.sendingPrice === undefined ||
      settings.sendingPrice === null ||
      isNaN(settings.sendingPrice) ||
      settings.sendingPrice < 0
    ) {
      toast({
        title: 'ข้อผิดพลาด❌',
        description: 'กรุณาใส่ค่าจัดส่งเป็นตัวเลขที่ไม่ติดลบ',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await updateSendingPrice({
        sendingPrice: settings.sendingPrice,
      });

      if (response && response.message?.includes('successfully')) {
        refetch();
        toast({
          title: 'สำเร็จ✅',
          description: `อัปเดตค่าจัดส่งสำเร็จ: ${settings.sendingPrice} บาท`,
        });
      } else {
        toast({
          title: 'ผิดพลาด❌',
          description: response?.error || 'ไม่สามารถอัปเดตค่าจัดส่งได้',
          variant: 'destructive',
        });
      }
    } catch (error) {
      logger(
        { object: error, data: { sendingPrice: settings.sendingPrice } },
        '[SettingPage] handleUpdateSendingPrice',
      );
      toast({
        title: 'ผิดพลาด❌',
        description: 'เกิดข้อผิดพลาดในการอัปเดตค่าจัดส่ง',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateDiscount = async () => {
    if (isRegistrationOpen) {
      toast({
        title: 'ไม่สามารถแก้ไขได้❌',
        description: 'ไม่สามารถแก้ไขส่วนลดได้ในระหว่างรอบการเปิดรับสมัคร',
        variant: 'destructive',
      });
      return;
    }

    if (!validateDiscountPercentages()) {
      return;
    }

    try {
      await updateDiscount(settings);
      refetch();
      toast({
        title: 'สำเร็จ✅',
        description: (
          <pre>
            ซื้อครบ 2 คอร์ส "{settings.discount2}% discount"
            <br />
            ซื้อครบ 3 คอร์ส "{settings.discount3}% discount"
          </pre>
        ),
      });
    } catch (error) {
      logger({ object: error }, '[SettingPage] handleUpdateDiscount');
    }
  };

  const validateDiscountPercentages = () => {
    if (isNaN(settings.discount2) || isNaN(settings.discount3)) {
      toast({
        title: 'ข้อผิดพลาด',
        description: 'กรุณาใส่ตัวเลขเปอร์เซ็นต์ส่วนลดที่ถูกต้อง',
        variant: 'destructive',
      });
      return false;
    }

    if (
      settings.discount2 < 0 ||
      settings.discount2 > 100 ||
      settings.discount3 < 0 ||
      settings.discount3 > 100
    ) {
      toast({
        title: 'ข้อผิดพลาด',
        description: 'เปอร์เซ็นต์ส่วนลดต้องอยู่ระหว่าง 0-100',
        variant: 'destructive',
      });
      return false;
    }

    if (settings.discount3 < settings.discount2) {
      toast({
        title: 'ข้อผิดพลาด',
        description:
          'ส่วนลดสำหรับ 3 คอร์สควรมากกว่าหรือเท่ากับส่วนลดสำหรับ 2 คอร์ส',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleUpdateDeadline = async () => {
    if (isRegistrationOpen) {
      toast({
        title: 'ไม่สามารถแก้ไขได้❌',
        description: 'ไม่สามารถแก้ไขระยะเวลาได้ในระหว่างรอบการเปิดรับสมัคร',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateDeadLine(settings);
      refetch();
      toast({
        title: 'สำเร็จ✅',
        description: `อัปเดตข้อมูลสำเร็จ ระยะเวลา: ${settings.deadLine} วัน`,
      });
    } catch (error) {
      logger({ object: error }, '[SettingPage] handleUpdateDeadline');
    }
  };

  const handleUpdateBankAccount = async () => {
    const isValidAccountNumber = /^[0-9-]+$/.test(settings.BanK_account_number);

    if (!isValidAccountNumber) {
      toast({
        title: 'ข้อผิดพลาด❌',
        description:
          'เลขบัญชีต้องประกอบด้วยตัวเลข (0-9) และเครื่องหมายขีด (-) เท่านั้น',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateBankAccount(settings);
      refetch();
      toast({
        title: 'สำเร็จ✅',
        description: (
          <pre>
            ชื่อบัญชี: {settings.BanK_account_name}
            <br />
            เลขบัญชี: {settings.BanK_account_number}
            <br />
            บัญชีธนาคาร:{' '}
            {bankList.find((bank) => bank.code === settings?.Bank_Code)?.name ||
              'ไม่พบข้อมูล'}
          </pre>
        ),
      });
    } catch (error) {
      logger({ object: error }, '[SettingPage] handleUpdateBankAccount');
      toast({
        title: 'ข้อผิดพลาด❌',
        description: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลบัญชีธนาคาร',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateRound = async () => {
    const firstStart = new Date(settings.first_start);
    const firstEnd = new Date(settings.first_end);
    const secondStart = new Date(settings.second_start);
    const secondEnd = new Date(settings.second_end);

    if (firstEnd <= firstStart) {
      toast({
        title: 'ผิดพลาด❌',
        description: 'วันสิ้นสุดรอบสมาชิกต้องมาหลังวันเริ่มต้น',
        variant: 'destructive',
      });
      return;
    }

    if (secondEnd <= secondStart) {
      toast({
        title: 'ผิดพลาด❌',
        description: 'วันสิ้นสุดรอบทั่วไปต้องมาหลังวันเริ่มต้น',
        variant: 'destructive',
      });
      return;
    }

    if (secondStart < firstEnd) {
      toast({
        title: 'ผิดพลาด❌',
        description: 'รอบทั่วไปต้องเริ่มหลังจากรอบสมาชิกสิ้นสุด',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateDateRound({
        first_start: firstStart,
        first_end: firstEnd,
        second_start: secondStart,
        second_end: secondEnd,
      });

      refetch();
      toast({
        title: 'สำเร็จ✅',
        description: (
          <pre>
            รอบสมาชิก: {settings.first_start} ถึง {settings.first_end}
            <br />
            รอบทั่วไป: {settings.second_start} ถึง {settings.second_end}
          </pre>
        ),
      });
    } catch (error) {
      toast({
        title: 'ผิดพลาด❌',
        description: 'ไม่สามารถอัปเดตข้อมูลได้',
        variant: 'destructive',
      });
      logger({ object: error }, '[SettingPage] handleUpdateRound');
    }
  };

  useEffect(() => {
    if (!adminSetting) return;

    const isValidDate = (date?: string | null) =>
      date && !isNaN(new Date(date).getTime());

    const getDefaultDateTime = (type: 'open' | 'close') => {
      const now = new Date();
      if (type === 'open') {
        now.setHours(12, 0, 0, 0);
      } else {
        now.setHours(19, 0, 0, 0);
      }
      return toDatetimeLocal(now);
    };

    const now = new Date();

    const first_start = isValidDate(adminSetting.first_start)
      ? toDatetimeLocal(new Date(adminSetting.first_start))
      : getDefaultDateTime('open');

    const first_end = isValidDate(adminSetting.first_end)
      ? toDatetimeLocal(new Date(adminSetting.first_end))
      : getDefaultDateTime('close');

    const second_start = isValidDate(adminSetting.second_start)
      ? toDatetimeLocal(new Date(adminSetting.second_start))
      : getDefaultDateTime('open');

    const second_end = isValidDate(adminSetting.second_end)
      ? toDatetimeLocal(new Date(adminSetting.second_end))
      : getDefaultDateTime('close');

    setSettings((prev) => ({
      ...prev,
      ...adminSetting,
      first_start,
      first_end,
      second_start,
      second_end,
    }));

    const fStart = new Date(first_start);
    const fEnd = new Date(first_end);
    const sStart = new Date(second_start);
    const sEnd = new Date(second_end);

    setIsRegistrationOpen(now >= fStart && now <= sEnd);

    setRegistrationType(
      now >= fStart && now <= fEnd
        ? 'นักเรียนเก่า'
        : now >= sStart && now <= sEnd
        ? 'นักเรียนใหม่'
        : 'ปิดรับสมัคร',
    );
  }, [adminSetting]);

  useEffect(() => {
    if (paymentImage) {
      setImage(paymentImage);
    }
  }, [paymentImage]);

  if (isLoading || isImageLoading) return <Loading />;

  return (
    <main className='flex flex-1 flex-col gap-4 p-6 pt-0'>
      <h1 className='text-4xl font-bold text-gray-800  dark:text-white'>
        การตั้งค่า
      </h1>

      {isRegistrationOpen && (
        <div className='p-4 mb-2 bg-yellow-100 text-yellow-800 rounded-lg border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200 dark:border-yellow-800'>
          <p className='font-bold flex items-center gap-2'>
            <Info className='h-5 w-5' />
            การรับสมัครกำลังเปิดอยู่
          </p>
          <p className='ml-7'>
            ไม่สามารถแก้ไขราคาหนังสือ ส่วนลด และระยะเวลาการส่งสลิปได้ในขณะนี้
          </p>
        </div>
      )}

      {/* รอบการเปิด */}
      <article className='flex flex-col gap-4 p-4 rounded-xl bg-primary-blue-400 shadow-xl dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='gap-2 flex text-center items-center text-xl font-bold text-white'>
            <Star />
            รอบการเปิดรับสมัคร
          </h1>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                className='ml-auto font-bold w-fit h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
                variant='outline'
              >
                ยืนยันการแก้ไข
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  ยืนยันการแก้ไขรอบการเปิดรับสมัคร
                </AlertDialogTitle>
                <AlertDialogDescription>
                  คุณต้องการบันทึกการเปลี่ยนแปลงวันที่ของรอบการเปิดรับสมัครใช่หรือไม่?
                  {isRegistrationOpen && (
                    <span className='block mt-2 font-semibold text-yellow-600 dark:text-yellow-400'>
                      หมายเหตุ: ขณะนี้อยู่ในช่วงเปิดรับสมัคร
                      การแก้ไขราคาหนังสือ, ส่วนลด, และระยะเวลาส่งสลิป
                      จะไม่สามารถทำได้จนกว่ารอบจะสิ้นสุด
                    </span>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction
                  className='bg-blue-500 text-white dark:text-white dark:bg-blue-500 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600'
                  onClick={() => handleUpdateRound()}
                >
                  ยืนยัน
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          {/* รอบ นักเรียนเก่า */}
          <section className='flex flex-wrap gap-2 items-center justify-between w-full h-fit rounded-xl bg-white dark:bg-slate-800/50 p-4'>
            <span className='flex gap-2 text-nowrap items-center'>
              {registrationType === 'นักเรียนเก่า' && (
                <ChevronsRight className='w-7 h-7 text-blue-500 dark:text-white shrink-0' />
              )}
              รอบ:
              <span className='font-normal text-nowrap'>
                {isRegistrationOpen ? (
                  'นักเรียนเก่า'
                ) : (
                  <>
                    นักเรียนใหม่{' '}
                    <span className='text-red-500 font-semibold'>
                      ปิดรับสมัคร
                    </span>
                  </>
                )}
              </span>
            </span>

            <span className='ml-auto flex justify-center items-center gap-2 font-normal text-blue-500 '>
              เปิด:
              <Input
                type='datetime-local'
                className='w-fit h-full bg-blue-500 dark:bg-blue-500 text-white font-bold'
                defaultValue={filterDateSetting(
                  adminSetting.first_start,
                  'open',
                )}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    first_start: e.target.value,
                  }))
                }
              />
            </span>

            <span className='flex justify-center items-center gap-2 font-normal text-red-500'>
              ปิด:
              <Input
                type='datetime-local'
                className='w-fit h-full bg-red-500 dark:bg-red-500 text-white font-bold'
                defaultValue={filterDateSetting(
                  adminSetting.first_end,
                  'close',
                )}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    first_end: e.target.value,
                  }))
                }
              />
            </span>
          </section>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          {/* รอบ นักเรียนใหม่ */}
          <section className='flex flex-wrap gap-2 items-center w-full h-fit rounded-xl bg-white dark:bg-slate-800/50 p-4'>
            <span className='flex text-nowrap gap-2 items-center'>
              {registrationType === 'นักเรียนใหม่' && (
                <ChevronsRight className='w-7 h-7 text-blue-500 dark:text-white shrink-0' />
              )}
              รอบ:
              <span className='font-normal text-nowrap'>
                {' '}
                {isRegistrationOpen ? (
                  'นักเรียนใหม่'
                ) : (
                  <>
                    นักเรียนใหม่{' '}
                    <span className='text-red-500 font-semibold'>
                      ปิดรับสมัคร
                    </span>
                  </>
                )}
              </span>
            </span>

            <span className='flex justify-center items-center gap-2 ml-auto font-normal text-blue-500 '>
              เปิด:
              <Input
                type='datetime-local'
                className='w-fit h-full bg-blue-500 dark:bg-blue-500 text-white font-bold'
                defaultValue={filterDateSetting(
                  adminSetting.second_start,
                  'open',
                )}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    second_start: e.target.value,
                  }))
                }
              />
            </span>

            <span className='flex justify-center items-center gap-2 font-normal text-red-500'>
              ปิด:
              <Input
                type='datetime-local'
                className=' w-fit h-full bg-red-500 dark:bg-red-500 text-white font-bold'
                defaultValue={filterDateSetting(
                  adminSetting.second_end,
                  'close',
                )}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    second_end: e.target.value,
                  }))
                }
              />
            </span>
          </section>
        </article>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className='ml-auto font-bold w-fit h-full bg-red-500 text-white dark:text-white dark:bg-red-500 hover:bg-red-600 hover:text-white dark:hover:bg-red-600'
              variant='destructive'
            >
              ลบข้อมูลรายซีซั่น
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                คุณยืนยันการลบข้อมูลรายซีซั่นใช่หรือไม่?
              </AlertDialogTitle>
              <AlertDialogDescription>
                ข้อมูลรายซีซั่น เช่น คอร์ส ตระกร้า จะถูกลบออกทั้งหมด
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
              <AlertDialogAction
                className='bg-red-500 text-white dark:text-white dark:bg-red-500 hover:bg-red-600 hover:text-white dark:hover:bg-red-600'
                onClick={() => handleDeleteSeason()}
              >
                ยืนยันการลบข้อมูล
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </article>

      {/* ราคาหนังสือ */}
      <article className='flex flex-col shadow-xl gap-4 p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <BookOpen />
            ราคาหนังสือ
          </h1>
          <Button
            className='ml-auto w-fit font-bold h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={() => handleUpdateBookPrice()}
            disabled={isRegistrationOpen}
          >
            ยืนยันราคาหนังสือ
          </Button>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ราคา</p>
            <Input
              type='number'
              placeholder='99'
              className='ml-auto w-auto lg:w-24 h-full'
              defaultValue={adminSetting?.bookPrice || 0}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  bookPrice: e.target.valueAsNumber,
                }))
              }
              disabled={isRegistrationOpen}
            />
            <span>บาท</span>
          </section>
          <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
            <Info />
            <div className='flex flex-col font-normal'>
              <p className='italic'>
                ราคาหนังสือที่กำหนดจะถูกใช้เป็นราคาปกติสำหรับหนังสือทุกเล่มในระบบ
              </p>
              {isRegistrationOpen && (
                <p className='italic text-red-500 mt-1'>
                  ไม่สามารถแก้ไขราคาหนังสือได้ในระหว่างรอบการเปิดรับสมัคร
                </p>
              )}
            </div>
          </article>
        </article>
      </article>

      {/* ค่าจัดส่ง */}
      <article className='flex flex-col shadow-xl gap-4 p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <Truck />
            ค่าจัดส่ง
          </h1>
          <Button
            className='ml-auto w-fit font-bold h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={handleUpdateSendingPrice}
            disabled={isRegistrationOpen}
          >
            ยืนยันค่าจัดส่ง
          </Button>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ราคา</p>
            <Input
              type='number'
              placeholder='50'
              className='ml-auto w-auto lg:w-24 h-full'
              value={settings?.sendingPrice ?? 0}
              min={0}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  sendingPrice:
                    e.target.value === '' ? 0 : parseFloat(e.target.value) || 0,
                }))
              }
              disabled={isRegistrationOpen}
            />
            <span>บาท</span>
          </section>
          <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
            <Info />
            <div className='flex flex-col font-normal'>
              <p className='italic'>
                ค่าจัดส่งที่กำหนดจะถูกนำไปใช้กับคำสั่งซื้อที่มีการจัดส่งหนังสือ
              </p>
              {isRegistrationOpen && (
                <p className='italic text-red-500 mt-1'>
                  ไม่สามารถแก้ไขค่าจัดส่งได้ในระหว่างรอบการเปิดรับสมัคร
                </p>
              )}
            </div>
          </article>
        </article>
      </article>

      {/* โปรโมชั่น */}
      <article className='flex flex-col gap-4 p-4 rounded-xl shadow-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <TicketPercent />
            โปรโมชั่น
          </h1>
          <Button
            className='ml-auto font-bold w-fit h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={() => handleUpdateDiscount()}
            disabled={isRegistrationOpen}
          >
            ยืนยันโปรโมชั่น
          </Button>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ซื้อครบ 2 คอร์ส</p>
            <Input
              type='number'
              placeholder='30'
              className='ml-auto w-fit h-full'
              max={100}
              min={0}
              defaultValue={adminSetting?.discount2 || 0}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  discount2: e.target.valueAsNumber,
                }))
              }
              disabled={isRegistrationOpen}
            />
            <Percent />
          </section>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center justify-between w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ซื้อครบ 3 คอร์ส</p>
            <Input
              type='number'
              placeholder='50'
              className='ml-auto w-fit h-full'
              max={100}
              min={0}
              defaultValue={adminSetting?.discount3 || 0}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  discount3: e.target.valueAsNumber,
                }))
              }
              disabled={isRegistrationOpen}
            />
            <Percent />
          </section>
        </article>
        <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
          <Info />
          <div className='flex flex-col font-normal'>
            <p className='italic'>
              ส่วนลดจะถูกคำนวณจากยอดรวมของคอร์สทั้งหมดที่ซื้อในครั้งเดียว
              กรุณาตั้งค่าส่วนลดเป็นเปอร์เซ็นต์ (0-100%)
            </p>
            {isRegistrationOpen && (
              <p className='italic text-red-500 mt-1'>
                ไม่สามารถแก้ไขส่วนลดได้ในระหว่างรอบการเปิดรับสมัคร
              </p>
            )}
          </div>
        </article>
      </article>

      {/* ราคาหนังสือ */}
      <article className='flex flex-col gap-4 p-4 rounded-xl shadow-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <BookOpen />
            การส่งสลิป
          </h1>
          <Button
            className='ml-auto w-fit font-bold h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={() => handleUpdateDeadline()}
            disabled={isRegistrationOpen}
          >
            ยืนยันระยะเวลา
          </Button>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ระยะเวลา</p>
            <Input
              type='number'
              placeholder='5'
              className='ml-auto lg:w-16 w-auto h-full'
              defaultValue={adminSetting?.deadLine || 0}
              min={1}
              max={100}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  deadLine: e.target.valueAsNumber,
                }))
              }
              disabled={isRegistrationOpen}
            />
            <span>วัน</span>
          </section>
        </article>
        <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
          <Info />
          <div className='flex flex-col font-normal'>
            <p className='italic'>
              จำนวนวันที่อนุญาตให้ผู้เรียนส่งหลักฐานการชำระเงินหลังจากทำการสั่งซื้อ
            </p>
            <p className='italic text-red-500'>
              "หากผู้เรียนไม่ส่งสลิปภายในระยะเวลาที่กำหนด
              ระบบจะยกเลิกคำสั่งซื้อโดยอัตโนมัติ"
            </p>
            {isRegistrationOpen && (
              <p className='italic text-red-500 mt-1'>
                ไม่สามารถแก้ไขระยะเวลาการส่งสลิปได้ในระหว่างรอบการเปิดรับสมัคร
              </p>
            )}
          </div>
        </article>
      </article>

      {/*เลขบัชญี*/}
      <article className='flex flex-col gap-4 p-4 rounded-xl shadow-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <Landmark />
            บัญชีธนาคาร
          </h1>
          <Button
            className='ml-auto w-fit font-bold h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
            variant='outline'
            onClick={() => handleUpdateBankAccount()}
          >
            ยืนยันบัญชีธนาคาร
          </Button>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ชื่อบัญชี</p>
            <Input
              type='text'
              placeholder='นาง สมใจ สังข์ทอง'
              className='ml-auto w-auto h-full lg:w-48'
              defaultValue={adminSetting?.BanK_account_name}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  BanK_account_name: e.target.value,
                }))
              }
            />
          </section>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>
              {settings?.Bank_Code == '' ? 'เบอร์โทรศัพท์' : 'เลขบัญชี'}
            </p>
            <Input
              type='text'
              placeholder='0953212341'
              className='ml-auto w-auto h-full lg:w-48'
              defaultValue={adminSetting?.BanK_account_number}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  BanK_account_number: e.target.value,
                }))
              }
            />
          </section>
          <section className='flex gap-2 items-center w-full h-fit rounded-xl bg-slate-200/50 dark:bg-slate-800/50 p-4'>
            <p className='flex flex-wrap gap-2'>ธนาคาร</p>
            <Select
              defaultValue={
                selectedBank ? JSON.stringify(selectedBank) : undefined
              }
              onValueChange={(value) => {
                const bank = JSON.parse(value);
                setSettings((prev) => ({ ...prev, Bank_Code: bank.code }));
              }}
            >
              <SelectTrigger className='ml-auto w-[250px] h-full'>
                <SelectValue placeholder='เลือกธนาคาร' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>ธนาคาร</SelectLabel>
                  {bankList.map((bank) => (
                    <SelectItem key={bank.code} value={JSON.stringify(bank)}>
                      {bank.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </section>
        </article>
        <article className='font-bold flex flex-row p-2 gap-3 text-yellow-500'>
          <Info />
          <div className='flex flex-col font-normal'>
            <p className='italic'>
              กรุณาตรวจสอบความถูกต้องของสระ เ และ แ ในชื่อบัญชีของท่าน
            </p>
          </div>
        </article>
      </article>

      {/* การชำระเงิน */}
      <article className='flex flex-col gap-4 p-4 rounded-xl shadow-xl bg-slate-100/50 dark:bg-slate-800/50'>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-2 pr-4'>
          <h1 className='text-blue-500 gap-2 flex text-center items-center text-xl font-bold'>
            <BadgeDollarSign />
            QR Payment
          </h1>
        </article>
        <article className='font-bold grid auto-rows-min gap-4 grid-cols-1'>
          <section className='mx-auto items-center justify-center content-center text-red-500 italic font-bold text-center rounded-xl p-4'>
            {image ? (
              <Image
                src={image}
                alt='Uploaded QR Payment'
                width={300}
                height={200}
                className='rounded-xl object-contain'
                unoptimized
              />
            ) : (
              '"ไม่พบรูปภาพในระบบ กรุณาอัปโหลด"'
            )}
          </section>
        </article>
        <Input
          className='mx-auto w-fit'
          id='picture'
          type='file'
          onChange={handleImageUpload}
          accept='image/*'
        />
        <Button
          className='mx-auto font-bold mb-4 w-fit h-full text-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
          variant='outline'
          onClick={handleImageUploadClick}
        >
          ยืนยันอัปโหลด QR Payment
        </Button>
      </article>
    </main>
  );
}
