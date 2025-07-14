import { Metadata } from 'next';
import * as React from 'react';

export const metadata: Metadata = {
  title: 'test',
  description: 'for test only',
};

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
