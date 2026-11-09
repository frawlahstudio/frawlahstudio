// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'OMR', locale = 'ar-OM'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number, locale = 'ar-OM'): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatPercentage(value: number, locale = 'ar-OM'): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value / 100);
}

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export const OMAN_GOVERNORATES = [
  { code: 'MU', nameAr: 'مسقط', nameEn: 'Muscat' },
  { code: 'DH', nameAr: 'الظاهرة', nameEn: 'Al Dhahirah' },
  { code: 'DA', nameAr: 'الداخلية', nameEn: 'Al Dakhiliyah' },
  { code: 'SH', nameAr: 'شمال الشرقية', nameEn: 'Ash Sharqiyah North' },
  { code: 'WU', nameAr: 'جنوب الشرقية', nameEn: 'Ash Sharqiyah South' },
  { code: 'BA', nameAr: 'البريمي', nameEn: 'Al Buraimi' },
  { code: 'BU', nameAr: 'مسندم', nameEn: 'Musandam' },
  { code: 'ZU', nameAr: 'ظفار', nameEn: 'Dhofar' },
  { code: 'MA', nameAr: 'الوسطى', nameEn: 'Al Wusta' },
] as const;

export const PROPERTY_TYPES = [
  { value: 'shop', labelAr: 'محل تجاري مستقل', labelEn: 'Standalone Shop' },
  { value: 'mall_unit', labelAr: 'وحدة في مول', labelEn: 'Mall Unit' },
  { value: 'kiosk', labelAr: 'كشك/قارورة', labelEn: 'Kiosk' },
  { value: 'shared', labelAr: 'مساحة مشتركة', labelEn: 'Shared Space' },
] as const;

export const ACTIVITY_CATEGORIES = [
  { code: 'CAFE', nameAr: 'مقهى/كافيه', nameEn: 'Cafe', icon: 'coffee' },
  { code: 'RESTAURANT', nameAr: 'مطعم', nameEn: 'Restaurant', icon: 'utensils' },
  { code: 'SALON', nameAr: 'صالون تجميل', nameEn: 'Salon', icon: 'scissors' },
  { code: 'RETAIL', nameAr: 'متجر تجزئة', nameEn: 'Retail Shop', icon: 'shopping-bag' },
  { code: 'CLOUD_KITCHEN', nameAr: 'مطبخ سحابي', nameEn: 'Cloud Kitchen', icon: 'chef-hat' },
  { code: 'GENERAL', nameAr: 'تجارة عامة', nameEn: 'General Trading', icon: 'package' },
] as const;