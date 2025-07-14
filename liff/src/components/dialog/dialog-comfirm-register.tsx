import { MapPin, User } from 'lucide-react';

import { provinces } from '@/lib/provinces';

import { SummaryCard } from '@/components/register/summary-card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { SelectedCourse } from '@/types/course-type';
import { Address } from '@/types/register-page';

interface DialogConfirmRegisterProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  formData: {
    fullName: string;
    nickname: string;
    school: string;
    phone: string;
    studentType: string;
    deliveryOption: string;
  };
  address: Address | null;
  selectedCourses: SelectedCourse[];
}

export function DialogConfirmRegister({
  isOpen,
  onClose,
  onConfirm,
  formData,
  address,
  selectedCourses,
}: DialogConfirmRegisterProps) {
  const isConfirmDisabled = formData.deliveryOption === 'จัดส่ง' && !address;
  const addressTitle =
    formData.deliveryOption === 'จัดส่ง' ? 'ที่อยู่ของฉัน' : 'การรับหนังสือ';
  const addressIconColor =
    formData.deliveryOption === 'จัดส่ง' ? 'text-gray-500' : 'text-purple-600';

  const getProvinceThaiName = (provinceValue: string | undefined): string => {
    if (!provinceValue) return '-';
    const province = provinces.find((p) => p.value === provinceValue);
    return province ? province.label : provinceValue;
  };
  const formatPhoneNumber = (phone: string): string => {
    if (!phone) return '-';
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 10 && digits.startsWith('0')) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 9 && digits.startsWith('0')) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
    }
    return phone;
  };

  const modalAddressPhone = address?.phone
    ? formatPhoneNumber(address.phone)
    : '-';
  const formPhone = formatPhoneNumber(formData.phone);
  const displayProvince = getProvinceThaiName(address?.province);

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='max-w-md w-full h-full bg-white rounded-xl p-0 shadow-xl overflow-y-auto overflow-x-hidden'>
        <DialogHeader className='mt-6 rounded-t-xl flex flex-col items-center space-y-2 border-b border-gray-200'>
          <DialogTitle className='text-2xl mb-2 font-semibold text-black'>
            ✅ตรวจสอบรายการ
          </DialogTitle>
        </DialogHeader>

        <DialogDescription className='sr-only'></DialogDescription>
        {/* PERSONAL INFO */}
        <article className='px-4 space-y-4'>
          <section className='p-3 sm:p-4 bg-gray-100/60 rounded-lg border border-gray-200/90 space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 flex items-center'>
              <User className='w-4 h-4 mr-2 text-gray-500 flex-shrink-0' />
              ข้อมูลส่วนตัว
            </h3>

            <article className='flex flex-col space-y-1 text-sm pl-1 break-words'>
              <span className='whitespace-pre-wrap text-gray-800'>
                <strong className='font-medium text-gray-500 mr-2'>
                  ชื่อ นามสกุล:
                </strong>
                {formData.fullName || '-'} ({formData.nickname || '-'})
              </span>
              <span className='whitespace-pre-wrap text-gray-800'>
                <strong className='font-medium text-gray-500 mr-2'>
                  ประเภท:
                </strong>
                {formData.studentType === 'เก่า'
                  ? 'นักเรียนเก่า'
                  : 'นักเรียนใหม่'}
              </span>
              <span className='whitespace-pre-wrap text-gray-800'>
                <strong className='font-medium text-gray-500 mr-2'>
                  โรงเรียน:
                </strong>
                {formData.school || '-'}
              </span>
              <span className='whitespace-pre-wrap text-gray-800'>
                <strong className='font-medium text-gray-500 mr-2'>
                  โทรศัพท์:
                </strong>
                {formPhone}
              </span>
            </article>
          </section>

          {/* ADDRESS */}
          <section className='p-3 sm:p-4 bg-gray-100/60 rounded-lg border border-gray-200/90 space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 flex items-center'>
              <MapPin
                className={`w-4 h-4 mr-2 ${addressIconColor} flex-shrink-0`}
              />
              {addressTitle}
            </h3>
            <article className='flex flex-col space-y-1 text-sm pl-1 break-words'>
              {formData.deliveryOption === 'จัดส่ง' ? (
                address ? (
                  <>
                    <span className='whitespace-pre-wrap text-gray-800'>
                      <strong className='font-medium text-gray-500 mr-2'>
                        ชื่อผู้รับ:
                      </strong>
                      {address.recipient || '-'}
                    </span>
                    <span className='whitespace-pre-wrap text-gray-800'>
                      <strong className='font-medium text-gray-500 mr-2'>
                        โทรศัพท์:
                      </strong>
                      {modalAddressPhone}
                    </span>
                    <span className='whitespace-pre-wrap text-gray-800'>
                      <strong className='font-medium text-gray-500 mr-2'>
                        ที่อยู่:
                      </strong>
                      {address.fullAddress || '-'}, {displayProvince}{' '}
                      {address.postalCode || '-'}
                    </span>
                  </>
                ) : (
                  <span className=' whitespace-pre-wrap text-red-600 font-medium'>
                    ไม่พบข้อมูลที่อยู่จัดส่ง กรุณากลับไปแก้ไข
                  </span>
                )
              ) : (
                <span className='text-gray-800'>
                  นักเรียนเลือกรับหนังสือด้วยตนเอง (บ้านครูลี่)
                </span>
              )}
            </article>
          </section>
        </article>

        <SummaryCard
          items={selectedCourses}
          isModal={true}
          settings={null}
          handleRemoveCourse={() => {
            null;
          }}
        />

        <DialogFooter className='px-6 pb-5 pt-4 border-gray-200 flex flex-col sm:flex-row sm:justify-end space-y-2 sm:space-y-0 sm:space-x-3'>
          <Button
            type='button'
            onClick={onConfirm}
            className='w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white disabled:opacity-60 disabled:cursor-not-allowed'
            disabled={isConfirmDisabled}
          >
            ยืนยัน
          </Button>
          <Button
            type='button'
            variant='outline'
            onClick={onClose}
            className='w-full sm:w-auto bg-yellow-500 text-white hover:text-white hover:bg-yellow-600 focus-visible:ring-yellow-400'
          >
            แก้ไข
          </Button>
        </DialogFooter>
        {isConfirmDisabled && (
          <span className='text-xs text-red-600 text-center px-6 pb-3 -mt-2'>
            *กรุณาเพิ่มที่อยู่จัดส่งก่อนยืนยัน
          </span>
        )}
      </DialogContent>
    </Dialog>
  );
}
