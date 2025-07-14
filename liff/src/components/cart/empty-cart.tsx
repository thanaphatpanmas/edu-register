import { Plus, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function EmptyCart() {
  return (
    <main className='min-h-screen bg-white text-gray-800 container mx-auto w-full max-w-md px-6 py-6 text-center flex flex-col space-y-3 items-center justify-center'>
      <section>
        <header className='flex justify-center items-center mr-3'>
          <ShoppingCart className='w-24 h-24 text-gray-500' />
        </header>

        <h1 className='mt-4 text-lg font-semibold text-gray-800'>
          ตะกร้าสินค้าของคุณว่างเปล่า
        </h1>
        <p className='mt-2 text-sm text-gray-500'>
          กรุณาลงทะเบียนเรียนในคอร์สที่คุณสนใจ
        </p>

        <Link href='/register'>
          <button className='mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition mx-auto text-center'>
            <Plus className='text-white mb-1' />
            ลงทะเบียนสมัครเรียน
          </button>
        </Link>
      </section>
    </main>
  );
}
