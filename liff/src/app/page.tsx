'use client';
import liff from '@line/liff';
import Cookies from 'js-cookie';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import '@/lib/env';

import { initLiff } from '@/lib/liff';

// !UPDATE เพิ่ม middleware ถ้าไม่มี userId ใน cookie ให้ไป '/'

export default function HomePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | undefined>();
  const [userProfile, setUserProfile] = useState<string | undefined>();

  useEffect(() => {
    initLiff().then(() => {
      if (liff.isLoggedIn()) {
        liff.getProfile().then((profile) => {
          const idToken = liff.getIDToken();

          if (idToken) {
            Cookies.set('jwtToken', idToken, {
              expires: 7,
              secure: true,
              httpOnly: false,
              sameSite: 'Lax',
            });
          }

          Cookies.set('userId', profile.userId, { expires: 7 });
          Cookies.set('userName', profile.displayName, { expires: 7 });
          Cookies.set('userProfile', profile.pictureUrl || '', { expires: 7 });

          setUserName(profile.displayName);
          setUserId(profile.userId);
          setUserProfile(profile.pictureUrl);

          router.push('/cart');
        });
      } else {
        liff.login();
      }
    });
  }, [router]);

  const handleLogout = () => {
    liff.logout();
    setUserId(null);
    window.location.reload();
  };

  return (
    <main className='h-screen flex items-center justify-center bg-white w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl mx-auto shadow-lg rounded-lg p-6 sm:p-8'>
      <section className='flex flex-col items-center text-center gap-4'>
        {userProfile ? (
          <Image
            src={userProfile}
            alt='User Profile'
            width={100}
            height={100}
            className='rounded-full object-cover'
          />
        ) : (
          <div className='w-24 h-24 bg-gray-200 rounded-full animate-pulse' />
        )}

        <span className='text-black text-lg font-medium'>{userName}</span>

        {/* DEV ONLY */}

        {/* <span className='text-gray-600 mb-6 text-sm'>
          {userId ? (
            <p>User ID: {userId}</p>
          ) : (
            <p className='animate-pulse'>Loading...</p>
          )}
        </span>

        <div className='flex flex-col space-y-3 mb-8 w-full text-center'>
          <a
            href='/register'
            className='text-blue-600 hover:text-blue-800 font-medium underline transition duration-200'
          >
            หน้าฟอร์มสมัคร
          </a>
          <a
            href='/cart'
            className='text-blue-600 hover:text-blue-800 font-medium underline transition duration-200'
          >
            หน้าตระกร้า
          </a>
        </div> */}

        {userId && (
          <button
            onClick={handleLogout}
            className='bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded-lg transition duration-300'
          >
            Logout
          </button>
        )}
      </section>
    </main>
  );
}
