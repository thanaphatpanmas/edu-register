'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Course {
  price: number;
  bookFee: number;
}

interface PurchaseEntry {
  courses: Course[];
  discountRate: number;
  refundFromOld: number;
  discountFromNew: number;
  bookFeeTotal: number;
  actualPaid: number;
}

const getDiscountRate = (n: number): number => {
  if (n >= 3) return 0.1;
  if (n === 2) return 0.05;
  return 0;
};

export default function TestPage() {
  const [input, setInput] = useState('');
  const [courseList, setCourseList] = useState<Course[]>([]);
  const [history, setHistory] = useState<PurchaseEntry[]>([]);

  const handleAddCourses = () => {
    try {
      const newCourses = input.split(',').map((item) => {
        const [price, book] = item.split(':').map((x) => parseFloat(x.trim()));
        if (isNaN(price) || isNaN(book)) throw new Error('กรอกไม่ถูกต้อง');
        return { price, bookFee: book };
      });

      if (newCourses.length === 0) return;

      const oldCourses = [...courseList];
      const newCourseList = [...oldCourses, ...newCourses];

      const oldDiscount = getDiscountRate(oldCourses.length);
      const newDiscount = getDiscountRate(newCourseList.length);

      const sumPrices = (list: Course[]) =>
        list.reduce((sum, c) => sum + c.price, 0);
      const sumBooks = (list: Course[]) =>
        list.reduce((sum, c) => sum + c.bookFee, 0);

      const oldTotalBefore = sumPrices(oldCourses) * (1 - oldDiscount);
      const oldTotalAfter = sumPrices(oldCourses) * (1 - newDiscount);
      const refundFromOld = oldTotalBefore - oldTotalAfter;

      const newTotalPrice = sumPrices(newCourses);
      const discountFromNew = newTotalPrice * newDiscount;

      const bookFeeTotal = sumBooks(newCourses);

      const actualPaid =
        newTotalPrice - discountFromNew - refundFromOld + bookFeeTotal;

      setCourseList(newCourseList);
      setInput('');

      setHistory([
        ...history,
        {
          courses: newCourses,
          discountRate: newDiscount,
          refundFromOld,
          discountFromNew,
          bookFeeTotal,
          actualPaid,
        },
      ]);
    } catch (err) {
      alert('⚠️ กรุณากรอกในรูปแบบ: ราคา:ค่าหนังสือ เช่น 2600:200,4400:300');
    }
  };

  const totalCourses = courseList.length;
  const totalPaid = history.reduce((sum, h) => sum + h.actualPaid, 0);

  return (
    <main className='max-w-2xl mx-auto p-6 space-y-6'>
      <h1 className='text-2xl font-bold'>📚 ระบบคอร์ส + ค่าหนังสือ</h1>
      <p className='text-sm text-gray-600'>
        รูปแบบ: <code>ราคา:ค่าหนังสือ</code> เช่น <code>2600:200,4400:300</code>
      </p>

      <section className='flex space-x-2'>
        <Input
          placeholder='เช่น 2600:200,4400:300'
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button onClick={handleAddCourses}>เพิ่ม</Button>
      </section>

      <section className='space-y-4'>
        {history.map((entry, idx) => (
          <ul key={idx} className='border rounded-xl p-4 shadow-sm bg-gray-50'>
            <li>
              🛒 ซื้อคอร์สรอบนี้:{' '}
              {entry.courses.map((c) => `${c.price}:${c.bookFee}`).join(', ')}
            </li>
            <li>🎯 ส่วนลดตอนนี้: {entry.discountRate * 100}%</li>
            <li>
              ➖ ส่วนลดจากคอร์สใหม่: {entry.discountFromNew.toFixed(2)} บาท
            </li>
            <li>♻️ เงินคืนย้อนหลัง: {entry.refundFromOld.toFixed(2)} บาท</li>
            <li>📗 ค่าหนังสือทั้งหมด: {entry.bookFeeTotal.toFixed(2)} บาท</li>
            <li className='font-medium text-green-600'>
              💰 ต้องจ่ายรอบนี้: {entry.actualPaid.toFixed(2)} บาท
            </li>
          </ul>
        ))}
      </section>

      <section className='border-t pt-4 text-lg font-medium'>
        📦 คอร์สสะสม: {totalCourses} คอร์ส
        <br />
        💸 ยอดรวมที่จ่ายจริง:{' '}
        <span className='text-green-600'>{totalPaid.toFixed(2)} บาท</span>
      </section>
    </main>
  );
}
