'use client';

import { AxiosError } from 'axios';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import 'dayjs/locale/th';

dayjs.extend(isBetween);
dayjs.locale('th');

import logger from '@/lib/logger';
import useAx from '@/hooks/use-ax';
import { useToast } from '@/hooks/use-toast';

import { DialogAddress } from '@/components/dialog/dialog-address';
import { DialogConfirmRegister } from '@/components/dialog/dialog-comfirm-register';
import Loading from '@/components/loading';
import { AddressDisplay } from '@/components/register/address-display';
import { CourseSelection } from '@/components/register/course-selection';
import { NavigationButton } from '@/components/register/navigation-button';
import { PersornalFormDetails } from '@/components/register/personal-info-form';
import { ProgressBar } from '@/components/register/progress-bar';
import { SummaryCard } from '@/components/register/summary-card';

import {
  getAllCourses,
  getGeneralSettings,
  getUserAddress,
  registerUser,
} from '@/app/api/register/route';

import { SelectedCourse, TeacherCourses } from '@/types/course-type';
import {
  Address,
  addressResponse,
  FormData,
  GeneralSettings,
} from '@/types/register-page';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const userId = Cookies.get('userId') ?? null;
  const userName = Cookies.get('userName') ?? null;

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<SelectedCourse[]>([]);
  const [address, setAddress] = useState<Address | null>(null);
  const [isDialogAddressOpen, setIsDialogAddressOpen] = useState(false);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [registrationType, setRegistrationType] = useState('');
  const [dateRoundLabel, setDateRoundLabel] = useState('');
  const [dateChecked, setDateChecked] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {},
  );
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    nickname: '',
    school: '',
    phone: '',
    studentType: '',
    deliveryOption: '',
  });

  const validateForm = useCallback(() => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'กรุณากรอก ชื่อ นามสกุล';
    } else if (!formData.fullName.trim().includes(' ')) {
      newErrors.fullName = 'กรุณากรอกให้อยู่ในรูปแบบ: ชื่อ เว้นวรรค นามสกุล';
    }
    if (!formData.nickname.trim()) newErrors.nickname = 'กรุณากรอกชื่อเล่น';
    if (!formData.school.trim()) {
      newErrors.school = 'กรุณากรอกชื่อโรงเรียน';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'กรุณากรอกหมายเลขโทรศัพท์';
    } else if (!/^\d{10}$/.test(formData.phone.trim())) {
      newErrors.phone = 'หมายเลขโทรศัพท์ต้องประกอบด้วยตัวเลข 10 ตัว';
    }
    if (!formData.studentType)
      newErrors.studentType = 'กรุณาเลือกประเภทนักเรียน';
    if (!formData.deliveryOption)
      newErrors.deliveryOption = 'กรุณาเลือกวิธีการจัดส่ง/รับหนังสือ';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const { data: courses = [], isLoading: isCourseLoading } =
    useAx<TeacherCourses>(getAllCourses);
  const { data: generalSettings, isLoading: isSettingLoading } =
    useAx<GeneralSettings>(getGeneralSettings);
  const fetchUserAddress = useCallback(() => {
    if (!userId) {
      throw new Error('User ID is required to fetch the address');
    }
    return getUserAddress(userId);
  }, [userId]);
  const { data: userAddress } = useAx<addressResponse>(fetchUserAddress);

  const totalSteps = 2;
  const progress = (currentStep / totalSteps) * 100;
  const isSendingRequired = formData.deliveryOption === 'จัดส่ง';

  const handleFormChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSaveAddress = (newAddress: Address) => {
    setAddress(newAddress);
    setIsDialogAddressOpen(false);
  };

  const handleOpenConfirmationModal = () => {
    if (validateForm()) {
      setIsConfirmationModalOpen(true);
    } else {
      alert('กรุณากรอกข้อมูลนักเรียนให้ครบถ้วนและถูกต้อง');
      setCurrentStep(1);
    }
  };

  const handleConfirmRegistration = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setIsSubmitLoading(true);

    try {
      const coursesCode = selectedCourse.map((course) => {
        const baseId = String(course.coursesId);
        switch (course.type) {
          case 'zoom':
            return baseId + 'Z';
          case 'onsite':
            return baseId + 'S';
          case 'video':
            return baseId + 'V';
          default:
            return baseId;
        }
      });

      if (!userId || !userName) {
        toast({
          title: 'ข้อผิดพลาด',
          description: 'ไม่พบข้อมูลผู้ใช้ กรุณาลองใหม่อีกครั้ง',
          variant: 'destructive',
        });
        setIsSubmitting(false);
        setIsSubmitLoading(false);
        return;
      }

      const payload = {
        line: {
          line_id: userId,
          line_name: userName,
        },
        student: {
          name: formData.fullName.trim(),
          nickname: formData.nickname.trim(),
          tel: formData.phone,
          school: formData.school.trim(),
          isOld: formData.studentType === 'เก่า',
          course_id: coursesCode,
        },
        address: address ? JSON.stringify(address) : 'รับเอง',
        isSending: isSendingRequired,
      };
      await registerUser(payload);
      router.push('/cart');
    } catch (error) {
      logger({ object: error }, '[RegisterPage] handleConfirmRegistration');
      let titleMessage = 'ข้อผิดพลาด';
      let errorMessage = 'เกิดข้อผิดพลาดในการลงทะเบียน โปรดลองอีกครั้ง';

      if (error instanceof AxiosError) {
        const status = error.response?.status;
        const serverMessage = error.response?.data?.message;

        if (status === 604) {
          titleMessage = 'นักเรียนเลือกคอร์สเรียนซ้ำ';
          errorMessage = serverMessage;
        } else if (status === 607) {
          titleMessage = 'ไม่สามารถลงทะเบียนได้';
          errorMessage = serverMessage;
        } else if (status === 603) {
          titleMessage = 'ข้อผิดพลาดในการลงทะเบียน';
          errorMessage = serverMessage;
        }
      }

      toast({
        title: titleMessage,
        description: errorMessage,
        variant: 'destructive',
      });
      setIsSubmitting(false);
      setIsConfirmationModalOpen(false);
      setIsSubmitLoading(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < totalSteps) {
      if (currentStep === 1 && !validateForm()) {
        return;
      }
      if (
        currentStep === 1 &&
        formData.deliveryOption === 'จัดส่ง' &&
        !address
      ) {
        alert('กรุณาเพิ่มที่อยู่จัดส่งก่อนดำเนินการต่อ');
        return;
      }
      setCurrentStep((prev) => prev + 1);
    } else {
      if (!selectedCourse.length) {
        alert(
          'กรุณาเลือกคอร์สเรียนก่อน หรือตรวจสอบความถูกต้องของคอร์สที่เลือก',
        );
        return;
      }
      handleOpenConfirmationModal();
    }
  };

  const handleBackStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleRemoveCourse = (courseId: string) => {
    setSelectedCourse((prevSelectedCourses) =>
      prevSelectedCourses.filter((course) => course.coursesId !== courseId),
    );
  };

  const handleDateRound = useCallback(() => {
    if (
      !generalSettings ||
      !generalSettings.first_start ||
      !generalSettings.first_end ||
      !generalSettings.second_start ||
      !generalSettings.second_end
    ) {
      setRegistrationType('ปิดรับสมัคร');
      setDateRoundLabel('ไม่อยู่ในช่วงเวลารับสมัคร');
      return;
    }

    const now = new Date();

    const firstStart = new Date(generalSettings.first_start);
    const firstEnd = new Date(generalSettings.first_end);
    const secondStart = new Date(generalSettings.second_start);
    const secondEnd = new Date(generalSettings.second_end);

    const formatThaiDateRange = (start: Date, end: Date): string => {
      const toThaiDate = (date: Date) => {
        const thMonths = [
          'ม.ค.',
          'ก.พ.',
          'มี.ค.',
          'เม.ย.',
          'พ.ค.',
          'มิ.ย.',
          'ก.ค.',
          'ส.ค.',
          'ก.ย.',
          'ต.ค.',
          'พ.ย.',
          'ธ.ค.',
        ];

        const day = date.getDate();
        const month = thMonths[date.getMonth()];
        const year = (date.getFullYear() + 543).toString().slice(2);
        const hour = date.getHours().toString().padStart(2, '0');
        const minute = date.getMinutes().toString().padStart(2, '0');

        return `${day} ${month} ${year} (${hour}:${minute}น.)`;
      };

      return `${toThaiDate(start)} ถึง ${toThaiDate(end)}`;
    };

    if (now >= firstStart && now <= firstEnd) {
      setRegistrationType('นักเรียนเก่า');
      setDateRoundLabel(formatThaiDateRange(firstStart, firstEnd));
    } else if (now >= secondStart && now <= secondEnd) {
      setRegistrationType('นักเรียนใหม่');
      setDateRoundLabel(formatThaiDateRange(secondStart, secondEnd));
    } else {
      setRegistrationType('ปิดรับสมัคร');
      setDateRoundLabel('ไม่อยู่ในช่วงเวลารับสมัคร');
    }
    setDateChecked(true);
  }, [generalSettings]);

  useEffect(() => {
    handleDateRound();
  }, [handleDateRound]);

  useEffect(() => {
    const addressStr = userAddress?.address;
    if (!addressStr || addressStr === '') return;

    try {
      if (addressStr === 'รับเอง') {
        setFormData((prev) => ({ ...prev, deliveryOption: 'รับเอง' }));
      } else {
        const parsedAddress = JSON.parse(addressStr);

        setAddress({
          recipient: parsedAddress.recipient || '',
          phone: parsedAddress.phone || '',
          province: parsedAddress.province || '',
          fullAddress: parsedAddress.fullAddress || '',
          postalCode: parsedAddress.postalCode || '',
        });

        setFormData((prev) => ({ ...prev, deliveryOption: 'จัดส่ง' }));
      }
    } catch (error) {
      logger({ object: error }, '[RegisterPage] parsedAddress');
    }
  }, [userAddress?.address]);

  useEffect(() => {
    if (
      dateChecked &&
      registrationType === 'ปิดรับสมัคร'
    ) {
      router.push('/cart');
    }
  }, [
    dateChecked,
    registrationType,
    isCourseLoading,
    isSettingLoading,
    router,
  ]);

  if (isCourseLoading || isSettingLoading || isSubmitLoading) {
    return <Loading />;
  }

  return (
    <>
      <main className='min-h-screen w-full max-w-md mx-auto px-6 py-6 flex flex-col items-center container bg-white text-gray-800'>
        <ProgressBar
          progress={progress}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
        {/* PAGE 1 */}
        {currentStep === 1 && (
          <section className='w-full mt-5'>
            <h2 className='text-xl font-semibold mb-4 text-center text-gray-700'>
              ข้อมูลนักเรียน
            </h2>

            <PersornalFormDetails
              formData={formData}
              onChange={handleFormChange}
              errors={errors}
              isShipping={
                userAddress?.address !== null &&
                userAddress?.address !== 'รับเอง'
              }
              isPickup={userAddress?.address === 'รับเอง'}
              settings={generalSettings}
              registrationType={registrationType}
            />

            {formData.deliveryOption === 'จัดส่ง' && (
              <article className='mt-6 p-4 bg-gray-100 rounded-lg border border-gray-300'>
                <AddressDisplay
                  address={address}
                  onAddAddress={() => setIsDialogAddressOpen(true)}
                  onEditAddress={() => setIsDialogAddressOpen(true)}
                />
              </article>
            )}
          </section>
        )}

        {/* PAGE 2 */}
        {currentStep === 2 && (
          <section className='w-full mt-5'>
            <h2 className='text-xl font-semibold mb-4 text-center text-gray-700'>
              เลือกคอร์สและตรวจสอบสรุป
            </h2>
            <CourseSelection
              courses={courses || []}
              defaultValue={selectedCourse}
              onCheckboxChange={(values) => setSelectedCourse(values)}
              dateRoundLabel={dateRoundLabel}
            />
            <SummaryCard
              items={selectedCourse}
              isModal={false}
              settings={generalSettings}
              handleRemoveCourse={handleRemoveCourse}
            />
          </section>
        )}

        <NavigationButton
          currentStep={currentStep}
          totalSteps={totalSteps}
          onNext={handleNextStep}
          onBack={handleBackStep}
          nextButtonText={currentStep === totalSteps ? 'ตรวจสอบ' : 'ถัดไป'}
          isNextDisabled={
            currentStep === 1 &&
            formData.deliveryOption === 'จัดส่ง' &&
            !address
          }
          isConfirmDisabled={currentStep === 2 && !selectedCourse.length}
        />
      </main>

      <DialogAddress
        isOpen={isDialogAddressOpen}
        onClose={() => setIsDialogAddressOpen(false)}
        onSave={handleSaveAddress}
        initialData={address}
      />

      <DialogConfirmRegister
        isOpen={isConfirmationModalOpen}
        onClose={() => setIsConfirmationModalOpen(false)}
        onConfirm={handleConfirmRegistration}
        formData={formData}
        address={address}
        selectedCourses={selectedCourse}
      />
    </>
  );
}
