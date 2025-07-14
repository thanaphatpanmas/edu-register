import { filteredStudent } from '@/types/user-type';

type StudentItemProps = {
  student: filteredStudent;
};

// !CHANGE ตอนนี้ใช้การตัดทศนิยมอยู่ {parseFloat(Math.trunc(NUMBER).toFixed(0)).toLocaleString()} หากมีการเปลี่ยนแปลงให้เปลี่ยนที่นี่ด้วย

export function StudentItem({ student }: StudentItemProps) {
  const totalCoursePrice = student.courses.reduce((total, course) => {
    return total + course.priceBeforeDiscount;
  }, 0);
  return (
    <article className='bg-gray-200/60 p-2 rounded-xl grid grid-cols-10 items-center text-md text-start'>
      {/* ICON */}
      <span className='text-xl col-span-1'>👦🏻</span>

      {/* NAME & COURSE NAME */}
      <span className='col-span-7 break-words'>
        <span>{student.name}</span>
        <br />
        <span className='font-medium'>
          จำนวน{' '}
          {parseFloat(
            Math.trunc(student.courses.length).toFixed(0),
          ).toLocaleString()}{' '}
          คอร์ส
        </span>
      </span>

      {/* PRICE */}
      <span className='col-span-2 ml-auto text-nowrap'>
        {parseFloat(Math.trunc(totalCoursePrice).toFixed(0)).toLocaleString()}{' '}
        บาท
      </span>
    </article>
  );
}
