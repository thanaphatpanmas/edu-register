import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(
  price: number | null | undefined,
  includeUnit = true,
): string {
  if (price === null || price === undefined) return '';
  const formatted = new Intl.NumberFormat('th-TH').format(price);
  return includeUnit ? `${formatted} บาท` : formatted;
}
