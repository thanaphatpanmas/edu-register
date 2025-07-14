import { CreditCard, Info, SquareX, X } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { SelectedCourse } from '@/types/course-type';
import { GeneralSettings } from '@/types/register-page';

interface SummaryCardProps {
  items: SelectedCourse[];
  isModal: boolean | null;
  settings: GeneralSettings | null;
  handleRemoveCourse: (courseId: string) => void;
}

// !UPDATE แยก component ส่วนที่ map course list ออกมาเป็น component/summary-course-list ใหม่ (OPTIONAL FOR PERFORMANCE)
// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function SummaryCard({
  items,
  isModal,
  settings,
  handleRemoveCourse,
}: SummaryCardProps) {
  const bookPrice = settings?.bookPrice || 99;
  const totalBookPrice = items.length * bookPrice;
  const totalCoursePrice = items.reduce((total, item) => {
    return total + item.price;
  }, 0);
  const finalTotal = totalCoursePrice + totalBookPrice;

  return (
    <Card className='mb-4'>
      <CardHeader className='p-4'>
        <CardTitle
          className='flex items-center space-x-2 text-md
          font-semibold text-gray-700 dark:text-gray-200'
        >
          <CreditCard className={isModal ? 'w-4 h-4' : ''} />
          <span>ค่าใช้จ่าย</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <section className='space-y-2'>
          {items.length > 0 ? (
            items.map((item, index) => {
              return (
                <article
                  key={index}
                  className='grid grid-cols-10 auto-rows-auto gap-1 bg-primary-blue-500 p-3 rounded-lg'
                >
                  <span className='col-span-7 text-sm font-medium text-white'>
                    {item.courseName}
                  </span>

                  <span className='col-span-7 col-start-1 text-xs text-gray-200'>
                    <span className='font-medium'>
                      [
                      {item.type === 'onsite'
                        ? 'Onsite'
                        : item.type === 'zoom'
                          ? 'Zoom'
                          : 'Video'}
                      ]{' '}
                    </span>
                    {item.teacher}
                  </span>

                  <span className='col-span-7 col-start-1 text-xs text-gray-200'>
                    {item.date} {item.time}
                  </span>

                  {!isModal && (
                    <span className='col-span-3 col-start-8 row-start-1 h-fit w-fit justify-self-end'>
                      <X
                        className='w-5 h-5 p-[2px] text-red-500 bg-white rounded-full cursor-pointer'
                        onClick={() => handleRemoveCourse(item.coursesId)}
                      />
                    </span>
                  )}

                  <span
                    className={`text-white text-right  ${isModal
                      ? 'col-span-3 row-span-3 col-start-8 row-start-1 self-center'
                      : 'col-span-3 row-span-2 col-start-8 row-start-2 self-end'
                      }`}
                  >
                    {parseFloat(
                      Math.trunc(item.price).toFixed(0),
                    ).toLocaleString()}{' '}
                    บาท
                  </span>
                </article>
              );
            })
          ) : (
            <span className='text-center text-gray-500'>กรุณาเลือกคอร์ส</span>
          )}

          {/* BOOK PRICE */}
          {items.length > 0 && (
            <article className='mt-2 flex justify-between text-xs px-2 text-gray-600'>
              <span>
                ราคาหนังสือ{' '}
                {parseFloat(
                  Math.trunc(items.length).toFixed(0),
                ).toLocaleString()}{' '}
                เล่ม
              </span>
              <span>
                +
                {parseFloat(
                  Math.trunc(totalBookPrice).toFixed(0),
                ).toLocaleString()}{' '}
                บาท
              </span>
            </article>
          )}

          {/* TOTAL */}
          <article className='mt-4 flex justify-between bg-primary-blue-600 text-white p-2 rounded-lg font-semibold'>
            <span>ยอดรวม</span>
            <span>
              {parseFloat(Math.trunc(finalTotal).toFixed(0)).toLocaleString()}{' '}
              บาท
            </span>
          </article>
        </section>

        {/* NOTE ABOUT DISCOUNT */}
        <section className='mt-4 flex items-center text-amber-500 space-x-2 text-sm'>
          <Info className='h-4 w-4' />
          <span>ระบบจะคำนวณส่วนลดให้ในหน้าตะกร้าของฉัน</span>
        </section>
      </CardContent>
    </Card>
  );
}
