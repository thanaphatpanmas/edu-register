import { Filter, Search, Trash2 } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type CartFilterProps = {
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  orderStatusFilter: string;
  setOrderStatusFilter: Dispatch<SetStateAction<string>>;
  paymentStatusFilter: string;
  setPaymentStatusFilter: Dispatch<SetStateAction<string>>;
};

export function CartFilter({
  searchTerm,
  setSearchTerm,
  orderStatusFilter,
  setOrderStatusFilter,
  paymentStatusFilter,
  setPaymentStatusFilter,
}: CartFilterProps) {
  return (
    <section className='flex gap-4'>
      {/* SEARCH BAR */}
      <article className='relative flex-1 items-center'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500' />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder='ค้นหาชื่อไลน์...'
          className='pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white'
        />
      </article>

      {/* ORDER STATUS FILTER */}
      <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะตะกร้า' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all' className='dark:focus:bg-gray-600'>
            สถานะตะกร้า
          </SelectItem>
          <SelectItem
            value='success'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            ยืนยันคำสั่งซื้อ
          </SelectItem>
          <SelectItem
            value='pending'
            className='text-slate-500 focus:text-slate-600 dark:text-slate-400 dark:focus:text-slate-400 dark:focus:bg-gray-600'
          >
            รอดำเนินการ
          </SelectItem>
          <SelectItem
            value='reject'
            className='text-yellow-500 focus:text-yellow-600 dark:focus:text-yellow-500 dark:focus:bg-gray-600'
          >
            ปฏิเสธคำสั่งซื้อ
          </SelectItem>
          <SelectItem
            value='reserve'
            className='text-blue-500 focus:text-blue-600 dark:focus:text-blue-500 dark:focus:bg-gray-600'
          >
            จองที่นั่ง
          </SelectItem>
          <SelectItem
            value='delete'
            className='text-red-500 focus:text-red-600 dark:focus:text-red-500 dark:focus:bg-gray-600'
          >
            <article className='flex items-center justify-center gap-2'>
              <Trash2 className='w-4 h-4' />
              ถังขยะ
            </article>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* PAYMENT STATUS FILTER */}
      <Select
        value={paymentStatusFilter}
        onValueChange={setPaymentStatusFilter}
      >
        <SelectTrigger className='max-w-44 border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <Filter className='mr-2 h-4 w-4' />
          <SelectValue placeholder='กรองตามสถานะการจ่ายเงิน' />
        </SelectTrigger>
        <SelectContent className='dark:bg-gray-800 dark:border-gray-600 dark:text-white'>
          <SelectItem value='all'>สถานะชำระเงิน</SelectItem>
          <SelectItem
            value='payment'
            className='text-green-500 focus:text-green-600 dark:focus:text-green-500 dark:focus:bg-gray-600'
          >
            ✅ ชำระเงินเสร็จสิ้น
          </SelectItem>
          <SelectItem
            value='non-payment'
            className='text-red-500 focus:text-red-600 dark:focus:text-red-500 dark:focus:bg-gray-600'
          >
            ❌ ยังไม่ชำระเงิน
          </SelectItem>
        </SelectContent>
      </Select>
    </section>
  );
}
