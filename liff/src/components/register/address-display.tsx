import { MapPin, PlusCircle } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import { Address } from '@/types/register-page';

type AddressDisplayProps = {
  address: Address | 'รับเอง' | null;
  onAddAddress: () => void;
  onEditAddress: () => void;
};

export function AddressDisplay({
  address,
  onAddAddress,
  onEditAddress,
}: AddressDisplayProps) {
  const formatPhoneNumber = (phone: string | undefined) => {
    if (phone && phone.length === 10) {
      return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    }
    return phone;
  };
  return (
    <section className='w-full space-y-2'>
      <header className='flex justify-between items-center'>
        <Label className='font-primary flex items-center text-gray-700 text-md'>
          <MapPin
            className={`w-4 h-4 mr-1 ${
              address == 'รับเอง' && 'text-purple-600'
            }`}
          />
          {address == 'รับเอง' ? 'การรับหนังสือ' : 'ที่อยู่ของฉัน'}
        </Label>
        {address !== null && address !== 'รับเอง' && (
          <Button
            variant='link'
            className='text-red-500 underline hover:text-red-700 p-0 h-auto text-sm font-normal flex items-center'
            onClick={onEditAddress}
          >
            แก้ไข
          </Button>
        )}
      </header>

      {address === 'รับเอง' ? (
        <section className='text-sm text-gray-700 border rounded-md p-3 bg-white border-gray-300 text-center'>
          <span className='font-medium text-gray-800'>
            {' '}
            นักเรียนเลือกรับหนังสือด้วยตนเอง (บ้านครูลี่)
          </span>
        </section>
      ) : !address ? (
        <section className='flex flex-col items-center justify-center space-y-2 border rounded-md p-3 bg-white border-gray-300 text-center'>
          <span className='font-primary text-yellow-500 font-semibold py-1'>
            ไม่พบที่อยู่ กรุณาเพิ่มที่อยู่
          </span>
          <Button
            type='button'
            variant='default'
            className='bg-blue-500 hover:bg-blue-600 text-white font-primary inline-flex items-center rounded-full px-4 py-1.5 text-sm mt-2'
            onClick={onAddAddress}
          >
            <PlusCircle className='w-4 h-4 mr-1.5' />
            เพิ่มที่อยู่
          </Button>
        </section>
      ) : (
        <section className='flex flex-col space-y-1 text-sm text-left text-gray-700 border rounded-md p-3 bg-white border-gray-300 break-words'>
          <span className='whitespace-pre-wrap'>
            <strong className='font-medium text-gray-800'>ชื่อผู้รับ:</strong>{' '}
            {address.recipient}{' '}
            <span className='text-gray-500'>
              (
              {address && address.phone
                ? formatPhoneNumber(address.phone)
                : 'No phone number'}
              )
            </span>{' '}
          </span>
          <span className='whitespace-pre-wrap'>
            <strong className='font-medium text-gray-800'>ที่อยู่:</strong>{' '}
            {address.fullAddress} {address.province || '-'} {address.postalCode}
          </span>
        </section>
      )}
    </section>
  );
}
