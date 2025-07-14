import { Metadata } from 'next';
import * as React from 'react';

export const metadata: Metadata = {
  title: 'ลงทะเบียน',
  description: 'ลงทะเบียนคอร์สเรียน Kruly LIFF',
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
