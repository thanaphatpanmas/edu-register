function Loading() {
  return (
    <div className='flex flex-col items-center justify-center h-screen'>
      <div className='relative mb-4'>
        <div className='h-24 w-24 rounded-full border-t-8 border-b-8 border-gray-200'></div>
        <div className='absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-blue-600 animate-spin'></div>
      </div>

      <h2 className='text-2xl font-bold text-blue-800 mb-2'>กำลังโหลด</h2>
      <p className='text-lg text-blue-600'>โปรดรอสักครู่</p>
    </div>
  );
}

export default Loading;
