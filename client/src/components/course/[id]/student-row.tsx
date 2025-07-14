'use client';

import clsx from 'clsx';
import * as React from 'react';

import logger from '@/lib/logger';

import { DialogCart } from '@/components/dialog/dialog-cart';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TableCell, TableRow } from '@/components/ui/table';

import { getCartItemByStudent } from '@/app/api/courses/route';

import { StudentType } from '@/types/student-type';
import { CartItemType } from '@/types/user-type';

interface StudentRowProps {
  student: StudentType;
  handleChangeStudentStatus: (newStatus: string, student: StudentType) => void;
  refetchCourse: () => void;
  showStudentType: boolean;
}

// !FIX ชื่อคอร์สอย่างถูกต้อง

export function StudentRow({
  student,
  handleChangeStudentStatus,
  refetchCourse,
  showStudentType,
}: StudentRowProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [cartItemData, setCartItemData] = React.useState<CartItemType | null>(
    null,
  );

  const fetchCartItem = async () => {
    try {
      const cartItemData = await getCartItemByStudent(student._id);
      const enrichedCartItem = {
        ...cartItemData,
        userId: cartItemData.student[0].user,
      };
      setCartItemData(enrichedCartItem);
    } catch (error) {
      logger({ object: error }, '[StudentRow] fetchCartItem');
    }
  };

  return (
    <>
      <TableRow
        onClick={async () => {
          await fetchCartItem();
          setIsDialogOpen(true);
        }}
        className={clsx(
          'transition-colors hover:bg-primary-blue-200 dark:hover:bg-slate-700',
          student.status === 'reject' && 'text-red-500 dark:bg-red-500',
        )}
      >
        {showStudentType && (
          <TableCell
            className={`font-medium text-nowrap align-top ${
              student.isOld ? 'text-green-500' : 'text-blue-500'
            }`}
          >
            {student.isOld ? 'นักเรียนเก่า' : 'นักเรียนใหม่'}
          </TableCell>
        )}
        <TableCell className='font-medium break-word whitespace-pre-wrap align-top'>
          {student.name}
        </TableCell>
        <TableCell className='break-word whitespace-pre-wrap align-top'>
          {student.nickname}
        </TableCell>
        <TableCell className='break-all whitespace-pre-wrap align-top'>
          {student.school}
        </TableCell>
        <TableCell className='align-top text-nowrap'>{student.tel}</TableCell>
        <TableCell className='align-top text-nowrap'>
          {student.discount <= 0 ? (
            <div>-</div>
          ) : (
            <div>
              {parseFloat(
                Math.trunc(student.discount).toFixed(0),
              ).toLocaleString()}{' '}
              %
            </div>
          )}
        </TableCell>
        <TableCell className='align-top text-nowrap'>
          {parseFloat(
            Math.trunc(student.priceAfterDiscount).toFixed(0),
          ).toLocaleString()}
        </TableCell>
        <TableCell className='text-center text-nowrap align-top'>
          <span
            className={
              student.isPaymentSuccess ? 'text-green-500' : 'text-red-500'
            }
          >
            {student.isPaymentSuccess ? '✅ ชำระแล้ว' : '❌ ยังไม่ชำระ'}
          </span>
        </TableCell>
        <TableCell className='text-center align-top py-2 sm:py-4'>
          <DropdownMenu>
            <DropdownMenuTrigger
              className='w-full sm:w-24 h-fit'
              asChild
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                className={clsx(
                  'text-xs text-white sm:text-sm px-2 sm:px-3 py-1',
                  student.status === 'pending' &&
                    'bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-500 dark:hover:bg-yellow-400',
                  student.status === 'confirm' &&
                    'bg-green-500 hover:bg-green-600 dark:bg-green-500 dark:hover:bg-green-400',
                  student.status === 'reject' &&
                    'bg-red-500 hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-400',
                )}
              >
                {student.status === 'confirm'
                  ? 'ยืนยันแล้ว'
                  : student.status === 'reject'
                  ? 'ปฏิเสธ'
                  : 'รอดำเนินการ'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
              <DropdownMenuLabel className='text-xs sm:text-sm'>
                สถานะ
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={student.status}
                onValueChange={(newStatus) =>
                  handleChangeStudentStatus(newStatus, student)
                }
              >
                <DropdownMenuRadioItem
                  className='text-yellow-500 focus:text-yellow-600 dark:focus:text-yellow-400 text-xs sm:text-sm'
                  value='pending'
                >
                  รอดำเนินการ
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  className='text-green-500 focus:text-green-600 dark:focus:text-green-400 text-xs sm:text-sm'
                  value='confirm'
                >
                  ยืนยัน
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  className='text-red-500 focus:text-red-600 dark:focus:text-red-400 text-xs sm:text-sm'
                  value='reject'
                >
                  ปฏิเสธ
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      {isDialogOpen && (
        <DialogCart
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          cartItem={cartItemData}
          refetch={() => refetchCourse()}
          fetchCartItem={() => fetchCartItem()}
        />
      )}
    </>
  );
}
