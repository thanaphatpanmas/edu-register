'use client';

import { Info, Phone } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { FormData, GeneralSettings } from '@/types/register-page';

interface PersonalFormDetailsProps {
  isShipping: boolean;
  isPickup: boolean;
  formData: FormData;
  errors: Partial<Record<keyof FormData, string>>;
  onChange: (field: keyof FormData, value: string) => void;
  settings: GeneralSettings | null;
  registrationType: string;
}

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function PersornalFormDetails({
  formData,
  onChange,
  errors,
  isShipping,
  isPickup,
  settings,
  registrationType,
}: PersonalFormDetailsProps) {
  return (
    <main className='text-start space-y-4'>
      {/* FULL NAME */}
      <section className='space-y-1'>
        <Label htmlFor='fullName' className='font-primary'>
          ชื่อ-นามสกุล
        </Label>
        <Input
          id='fullName'
          value={formData.fullName}
          onChange={(e) => {
            const value = e.target.value.replace(/[^ก-๙a-zA-Z\s]/g, '');
            onChange('fullName', value);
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
            let cleaned = formData.fullName.replace(/\s+/g, ' ').trim();

            const words = cleaned.split(' ');

            if (words.length >= 3 && prefixesToRemove.includes(words[0])) {
              words.shift(); // ลบคำแรก (คำนำหน้า)
              cleaned = words.join(' ');
            }

            onChange('fullName', cleaned);
          }}
          placeholder='สมชาย แสนดี'
          className='font-primary bg-white border-gray-300 text-gray-900'
        />
        {errors.fullName && (
          <p className='text-red-500 text-sm'>{errors.fullName}</p>
        )}
      </section>

      {/* NICKNAME */}
      <section className='space-y-1'>
        <Label htmlFor='nickname' className='font-primary'>
          ชื่อเล่น
        </Label>
        <Input
          id='nickname'
          value={formData.nickname}
          onChange={(e) => {
            const value = e.target.value.replace(/[^ก-๙a-zA-Z\s]/g, '');
            onChange('nickname', value);
          }}
          onBlur={() => {
            const cleaned = formData.nickname.replace(/\s+/g, ' ').trim();
            onChange('nickname', cleaned);
          }}
          placeholder='เจ้าสมุทร'
          className='font-primary bg-white border-gray-300 text-gray-900'
        />
        {errors.nickname && (
          <p className='text-red-500 text-sm'>{errors.nickname}</p>
        )}
      </section>

      {/* SCHOOL */}
      <section className='space-y-1'>
        <Label htmlFor='school' className='font-primary'>
          โรงเรียน
        </Label>
        <Input
          id='school'
          value={formData.school}
          onChange={(e) => {
            let value = e.target.value;

            value = value.replace(/[^ก-๙a-zA-Z0-9\s]/g, '');

            onChange('school', value);
          }}
          onBlur={() => {
            let cleaned = formData.school.replace(/\s+/g, ' ').trim();
            cleaned = cleaned.replace(/^(โรงเรียน\s*|รร\s*)/gi, '');

            onChange('school', cleaned);
          }}
          placeholder='เตรียมอุดมศึกษา'
          className='font-primary bg-white border-gray-300 text-gray-900'
        />
        {errors.school && (
          <p className='text-red-500 text-sm'>{errors.school}</p>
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
            value={formData.phone}
            onChange={(e) =>
              onChange('phone', e.target.value.replace(/\D/g, ''))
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
          <p id='phone-error' className='text-red-500 text-sm mt-1'>
            {errors.phone}
          </p>
        )}
      </section>

      {/* STUDENT TYPE */}
      <section className='space-y-2'>
        {registrationType === 'นักเรียนเก่า' ? (
          <Label className='font-primary flex items-center gap-2'>
            ประเภทนักเรียน
            <section className='flex items-center gap-1'>
              <Info className='w-4 h-4 text-yellow-500' />
              <span className='text-yellow-500 text-sm font-normal'>
                รอบนี้เปิดรับสมัครนักเรียนเก่าเท่านั้น
              </span>
            </section>
          </Label>
        ) : (
          <Label className='font-primary'>ประเภทนักเรียน</Label>
        )}
        <RadioGroup
          value={formData.studentType}
          onValueChange={(value) => onChange('studentType', value)}
          className='flex flex-col space-y-1 pt-1'
        >
          <article className='flex items-center space-x-3 px-2'>
            <RadioGroupItem value='เก่า' id='oldStudent' className='w-5 h-5' />
            <Label
              htmlFor='oldStudent'
              className='font-primary text-gray-700 font-normal text-base md:text-lg'
            >
              นักเรียนเก่า
            </Label>
          </article>
          <article className='flex items-center space-x-3 px-2'>
            <RadioGroupItem
              disabled={registrationType === 'นักเรียนเก่า' ? true : false}
              value='ใหม่'
              id='newStudent'
              className='w-5 h-5'
            />
            <Label
              htmlFor='newStudent'
              className='font-primary text-gray-700 font-normal text-base md:text-lg'
            >
              นักเรียนใหม่
            </Label>
          </article>
        </RadioGroup>
        {errors.studentType && (
          <p className='text-red-500 text-sm'>{errors.studentType}</p>
        )}
      </section>

      {/* DELIVERY OPTION */}
      <section className='space-y-2'>
        <Label className='font-primary'>การจัดส่งหนังสือ</Label>
        <RadioGroup
          value={formData.deliveryOption}
          onValueChange={(value) => onChange('deliveryOption', value)}
          className='flex flex-col space-y-1 pt-1 text-sm'
        >
          {!isShipping && (
            <article className='flex items-center space-x-3 px-2'>
              <RadioGroupItem
                value='รับเอง'
                id='selfPickup'
                className='w-5 h-5'
              />
              <Label
                htmlFor='selfPickup'
                className='font-primary text-gray-700 font-normal text-base md:text-lg'
              >
                รับหนังสือเอง (บ้านครูลี่)
              </Label>
            </article>
          )}
          {!isPickup && (
            <article className='flex items-center space-x-3 px-2'>
              <RadioGroupItem
                value='จัดส่ง'
                id='delivery'
                className='w-5 h-5'
              />
              <Label
                htmlFor='delivery'
                className='font-primary text-gray-700 font-normal text-base md:text-lg'
              >
                จัดส่งตามที่อยู่ (+
                {parseFloat(
                  Math.trunc(settings?.sendingPrice ?? 0).toFixed(0),
                ).toLocaleString()}{' '}
                บาท)
              </Label>
            </article>
          )}
        </RadioGroup>
        {errors.deliveryOption && (
          <p className='text-red-500 text-sm'>{errors.deliveryOption}</p>
        )}
      </section>
    </main>
  );
}
