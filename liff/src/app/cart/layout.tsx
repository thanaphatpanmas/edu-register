import { Metadata } from 'next';
import * as React from 'react';

export const metadata: Metadata = {
  title: 'ตะกร้าของฉัน',
  description: 'ตะกร้าของฉันบ้านครูลี่',
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
