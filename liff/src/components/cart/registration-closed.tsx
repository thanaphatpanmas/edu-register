import liff from '@line/liff';
import { Ban } from 'lucide-react';

export default function RegistrationClosed() {
  return (
    <main className='min-h-screen bg-white text-gray-800 container mx-auto w-full max-w-md px-6 py-6 text-center flex flex-col space-y-3 items-center justify-center'>
      <section className='flex flex-col items-center justify-center min-h-[60vh] text-center px-4'>
        <header className='mb-6'>
          <Ban className='w-20 h-20 text-red-500' />
        </header>

        <h1 className='text-2xl font-bold text-red-600 mb-2'>
          ไม่อยู่ในช่วงเวลาการรับสมัคร
        </h1>

        <p className='text-gray-600 text-sm max-w-md'>
          ระบบเปิดรับสมัครเฉพาะในช่วงเวลาที่กำหนด
          กรุณาตรวจสอบช่วงเวลารับสมัครอีกครั้ง หรือกลับมาใหม่ในภายหลัง
        </p>

        <button
          onClick={() => liff.closeWindow()}
          className='mt-6 px-6 py-2 bg-gray-300 text-gray-800 rounded-full hover:bg-gray-400 transition'
        >
          ปิดหน้านี้
        </button>
      </section>
    </main>
  );
}
