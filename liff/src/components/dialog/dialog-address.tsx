import { Phone } from 'lucide-react';
import { useEffect, useState } from 'react';

import { provinces } from '@/lib/provinces';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { Address } from '@/types/register-page';

interface DialogAddressProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: Address) => void;
  initialData: Address | 'รับเอง' | null;
}

export function DialogAddress({
  isOpen,
  onClose,
  onSave,
  initialData,
}: DialogAddressProps) {
  const [form, setForm] = useState<Address>({
    recipient: '',
    phone: '',
    province: '',
    fullAddress: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState<{
    [key in keyof Address]?: string;
  }>({});

  const validateForm = (): boolean => {
    const newErrors: { [key in keyof Address]?: string } = {};
    if (!form.recipient.trim()) {
      newErrors.recipient = 'กรุณากรอกชื่อผู้รับ';
    } else if (!/^[A-Za-zก-๙\s]+$/.test(form.recipient.trim())) {
      newErrors.recipient =
        'ชื่อผู้รับต้องเป็นตัวอักษรเท่านั้น (ไม่สามารถใช้ตัวเลขหรืออักษรพิเศษได้)';
    }
    if (!form.phone.trim()) {
      newErrors.phone = 'กรุณากรอกหมายเลขโทรศัพท์';
    } else if (!/^\d{10}$/.test(form.phone.trim())) {
      newErrors.phone = 'หมายเลขโทรศัพท์ต้องประกอบด้วยตัวเลข 10 ตัว';
    }
    if (!form.province) newErrors.province = 'กรุณาเลือกจังหวัด';
    if (!form.fullAddress.trim()) newErrors.fullAddress = 'กรุณากรอกที่อยู่';
    if (!form.postalCode.trim()) {
      newErrors.postalCode = 'กรุณากรอกรหัสไปรษณีย์';
    } else if (!/^\d{5}$/.test(form.postalCode.trim())) {
      newErrors.postalCode = 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 ตัว';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    onSave({
      ...form,
      recipient: form.recipient.trim(),
      fullAddress: form.fullAddress.trim(),
    });
  };

  useEffect(() => {
    if (!isOpen || !initialData || typeof initialData === 'string') return;

    const { recipient, phone, province, fullAddress, postalCode } = initialData;

    setForm({
      recipient,
      phone,
      province:
        provinces.find((p) => p.value.toLowerCase() === province.toLowerCase())
          ?.label || province,
      fullAddress,
      postalCode,
    });

    setErrors({});
  }, [initialData, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='w-full h-fit bg-white rounded-lg p-6'>
        <DialogHeader className='text-left'>
          <DialogTitle className='text-xl font-semibold text-gray-800'>
            {initialData ? 'แก้ไขที่อยู่' : 'เพิ่มที่อยู่'}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className='sr-only'></DialogDescription>
        {/* FORM */}
        <article className='p-1 pt-3 border-t space-y-6 overflow-y-auto'>
          {/* NAME */}
          <section className='space-y-1.5'>
            <Label
              htmlFor='recipient'
              className='text-sm font-medium text-gray-600'
            >
              ชื่อผู้รับ <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='recipient'
              value={form.recipient}
              onChange={(e) => {
                const value = e.target.value.replace(/[^ก-๙a-zA-Z\s]/g, '');
                setForm((prevForm) => ({ ...prevForm, recipient: value }));
              }}
              onBlur={() => {
                const prefixesToRemove = [
                  'นาย',
                  'นาง',
                  'นางสาว',
                  'เด็กชาย',
                  'เด็กหญิง',
                  'ดช',
                  'ดญ',
                  'Mr',
                  'Mrs',
                  'Ms',
                  'Miss',
                ];

                let cleaned = form.recipient.replace(/\s+/g, ' ').trim();

                const words = cleaned.split(' ');

                if (words.length >= 3 && prefixesToRemove.includes(words[0])) {
                  words.shift();
                  cleaned = words.join(' ');
                }

                setForm((prevForm) => ({ ...prevForm, recipient: cleaned }));
              }}
              placeholder='สมชาย แสนดี'
              className={`font-primary bg-white border-gray-300 text-gray-900 ${
                errors.recipient ? 'border-red-500' : ''
              }`}
              aria-invalid={!!errors.recipient}
              aria-describedby={
                errors.recipient ? 'recipient-error' : undefined
              }
            />

            {errors.recipient && (
              <span id='recipient-error' className='text-red-500 text-sm mt-1'>
                {errors.recipient}
              </span>
            )}
          </section>

          {/* PHONE */}
          <section className='space-y-1.5'>
            <Label
              htmlFor='modalPhone'
              className='text-sm font-medium text-gray-600'
            >
              โทรศัพท์ <span className='text-red-500'>*</span>
            </Label>
            <article className='flex space-x-2'>
              <figure className='flex items-center justify-center border rounded-l-md px-3 py-2 bg-gray-100 border-gray-300 text-gray-700 w-12'>
                {' '}
                <Phone className='w-4 h-4' />
              </figure>
              <Input
                id='modalPhone'
                type='tel'
                inputMode='numeric'
                value={form.phone}
                onChange={(e) =>
                  setForm((prevForm) => ({
                    ...prevForm,
                    phone: e.target.value.replace(/\D/g, ''),
                  }))
                }
                placeholder='0987654321'
                maxLength={10}
                className={`font-primary bg-white border-gray-300 text-gray-900 flex-1 rounded-l-none ${
                  errors.phone ? 'border-red-500' : ''
                }`}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
              />
            </article>
            {errors.phone && (
              <span id='phone-error' className='text-red-500 text-sm mt-1'>
                {errors.phone}
              </span>
            )}
          </section>

          {/* PROVINCE SELECTION */}
          <section className='space-y-1.5'>
            <Label
              htmlFor='province'
              className='text-sm font-medium text-gray-600'
            >
              จังหวัด <span className='text-red-500'>*</span>
            </Label>
            <Select
              value={form.province}
              onValueChange={(value) =>
                setForm((prevForm) => ({ ...prevForm, province: value }))
              }
            >
              <SelectTrigger
                id='province'
                className={`w-full bg-white border-gray-300 text-gray-900 ${
                  errors.province ? 'border-red-500' : ''
                }`}
                aria-invalid={!!errors.province}
                aria-describedby={
                  errors.province ? 'province-error' : undefined
                }
              >
                <SelectValue placeholder='เลือกจังหวัด' />
              </SelectTrigger>
              <SelectContent className='max-h-[250px] overflow-y-auto bg-white z-50'>
                {provinces.map((prov) => (
                  <SelectItem key={prov.value} value={prov.label}>
                    {prov.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.province && (
              <span id='province-error' className='text-red-500 text-sm mt-1'>
                {errors.province}
              </span>
            )}
          </section>

          {/* ADDRESS */}
          <section className='space-y-1.5 w-full'>
            <Label
              htmlFor='fullAddress'
              className='text-sm font-medium text-gray-600'
            >
              บ้านเลขที่, ถนน, แขวง/ตำบล, เขต/อำเภอ{' '}
              <span className='text-red-500'>*</span>
            </Label>
            <Textarea
              id='fullAddress'
              value={form.fullAddress}
              onChange={(e) => {
                setForm((prevForm) => ({
                  ...prevForm,
                  fullAddress: e.target.value,
                }));
              }}
              onBlur={() => {
                const cleaned = form.fullAddress.replace(/\s+/g, ' ').trim();
                setForm((prevForm) => ({ ...prevForm, fullAddress: cleaned }));
              }}
              placeholder='99/12 รามคำแหง 24 รามคำแหง หัวหมาก บางกะปิ'
              className={`font-primary bg-white border-gray-300 text-gray-900 ${
                errors.fullAddress ? 'border-red-500' : ''
              }`}
              rows={3}
              aria-invalid={!!errors.fullAddress}
              aria-describedby={
                errors.fullAddress ? 'fullAddress-error' : undefined
              }
            />
            {errors.fullAddress && (
              <span
                id='fullAddress-error'
                className='text-red-500 text-sm mt-1'
              >
                {errors.fullAddress}
              </span>
            )}
          </section>

          {/* POSTAL CODE */}
          <section className='space-y-1.5'>
            <Label
              htmlFor='postalCode'
              className='text-sm font-medium text-gray-600'
            >
              รหัสไปรษณีย์ <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='postalCode'
              type='tel'
              inputMode='numeric'
              value={form.postalCode}
              onChange={(e) =>
                setForm((prevForm) => ({
                  ...prevForm,
                  postalCode: e.target.value.replace(/\D/g, ''),
                }))
              }
              placeholder='40300'
              maxLength={5}
              className={`font-primary bg-white border-gray-300 text-gray-900 ${
                errors.postalCode ? 'border-red-500' : ''
              }`}
              aria-invalid={!!errors.postalCode}
              aria-describedby={
                errors.postalCode ? 'postalCode-error' : undefined
              }
            />
            {errors.postalCode && (
              <span id='postalCode-error' className='text-red-500 text-sm mt-1'>
                {errors.postalCode}
              </span>
            )}
          </section>
        </article>

        <DialogFooter className=' border-gray-200'>
          <Button
            type='button'
            onClick={handleSave}
            className='w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-md transition-colors'
          >
            ยืนยัน
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
