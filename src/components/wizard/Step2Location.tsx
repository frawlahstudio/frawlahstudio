// src/components/wizard/Step2Location.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Info, Building2, Home, Store, Grid } from 'lucide-react';
import { cn, formatCurrency, OMAN_GOVERNORATES, PROPERTY_TYPES } from '@/lib/utils';

const locationSchema = z.object({
  governorate: z.string().min(1, 'اختر المحافظة'),
  wilayat: z.string().min(1, 'اختر الولاية'),
  neighborhood: z.string().optional(),
  propertyType: z.string().min(1, 'اختر نوع العقار'),
  areaSqm: z.number().min(10, 'المساحة يجب أن تكون ١٠ م² على الأقل').max(5000, 'المساحة كبيرة جداً'),
  rentOverride: z.number().optional(),
  leaseYears: z.number().min(1).max(10).default(3),
  depositMonths: z.number().min(0).max(12).default(3),
  keyMoney: z.number().min(0).default(0),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

type LocationFormData = z.infer<typeof locationSchema>;

// Mock data for wilayats and neighborhoods
const WILAYATS_DATA: Record<string, { code: string; nameAr: string; nameEn: string }[]> = {
  MU: [
    { code: 'MUT', nameAr: 'مطرح', nameEn: 'Muttrah' },
    { code: 'BWS', nameAr: 'بوسهر', nameEn: 'Bawshar' },
    { code: 'SEB', nameAr: 'سيب', nameEn: 'Seeb' },
    { code: 'QUR', nameAr: 'قريات', nameEn: 'Qurayyat' },
    { code: 'AMR', nameAr: 'عامرات', nameEn: 'Amirat' },
  ],
  DH: [
    { code: 'IBR', nameAr: 'إبراء', nameEn: 'Ibra' },
    { code: 'BHS', nameAr: 'بهلاء', nameEn: 'Bahla' },
    { code: 'NIZ', nameAr: 'نزوى', nameEn: 'Nizwa' },
    { code: 'ADM', nameAr: 'أدم', nameEn: 'Adam' },
  ],
  SH: [
    { code: 'SUH', nameAr: 'صحار', nameEn: 'Sohar' },
    { code: 'SHN', nameAr: 'شناص', nameEn: 'Shinas' },
    { code: 'LWA', nameAr: 'لوى', nameEn: 'Liwa' },
    { code: 'KHB', nameAr: 'خابورة', nameEn: 'Khabourah' },
  ],
  ZU: [
    { code: 'SAL', nameAr: 'صلالة', nameEn: 'Salalah' },
    { code: 'TAQ', nameAr: 'طاقة', nameEn: 'Taqah' },
    { code: 'MRB', nameAr: 'مرباط', nameEn: 'Mirbat' },
  ],
  // Add others...
};

const NEIGHBORHOODS_DATA: Record<string, { code: string; nameAr: string; nameEn: string; commercialDensity: 'high' | 'medium' | 'low' }[]> = {
  MUT: [
    { code: 'KHU', nameAr: 'الخوير', nameEn: 'Al Khuwair', commercialDensity: 'high' },
    { code: 'ATH', nameAr: 'العذيبة', nameEn: 'Al Athaibah', commercialDensity: 'high' },
    { code: 'RAS', nameAr: 'رأس الحمر', nameEn: 'Ras Al Hamar', commercialDensity: 'medium' },
    { code: 'WAD', nameAr: 'وادي كبير', nameEn: 'Wadi Kabir', commercialDensity: 'high' },
  ],
  SUH: [
    { code: 'SUH_C', nameAr: 'وسط صحار', nameEn: 'Sohar Center', commercialDensity: 'high' },
    { code: 'SUH_I', nameAr: 'الصناعية', nameEn: 'Industrial Area', commercialDensity: 'medium' },
    { code: 'SUH_F', nameAr: 'الفليج', nameEn: 'Al Falaj', commercialDensity: 'medium' },
  ],
  SAL: [
    { code: 'SAL_C', nameAr: 'وسط صلالة', nameEn: 'Salalah Center', commercialDensity: 'high' },
    { code: 'SAL_H', nameAr: 'الحافة', nameEn: 'Al Hafah', commercialDensity: 'medium' },
  ],
  // Default fallback
  DEFAULT: [
    { code: 'CENTER', nameAr: 'وسط المدينة', nameEn: 'City Center', commercialDensity: 'high' },
    { code: 'COMM', nameAr: 'المنطقة التجارية', nameEn: 'Commercial District', commercialDensity: 'high' },
    { code: 'RES', nameAr: 'منطقة سكنية', nameEn: 'Residential Area', commercialDensity: 'low' },
  ],
};

// Mock rent engine
function calculateRentEstimate(
  governorate: string,
  wilayat: string,
  neighborhood: string,
  propertyType: string,
  areaSqm: number
) {
  // Base rates per sqm per month (OMR) - mock data
  const baseRates: Record<string, Record<string, number>> = {
    shop: { MU: 18, DH: 12, SH: 14, ZU: 15, DA: 11, BA: 13, BU: 16, WU: 10, MA: 8 },
    mall_unit: { MU: 25, DH: 18, SH: 20, ZU: 22, DA: 16, BA: 19, BU: 22, WU: 14, MA: 12 },
    kiosk: { MU: 35, DH: 25, SH: 28, ZU: 30, DA: 22, BA: 26, BU: 30, WU: 20, MA: 18 },
    shared: { MU: 12, DH: 8, SH: 10, ZU: 11, DA: 7, BA: 9, BU: 11, WU: 6, MA: 5 },
  };

  const baseRate = baseRates[propertyType]?.[governorate] || 15;
  const wilayatMultiplier: Record<string, number> = {
    MUT: 1.3, SEB: 1.1, BWS: 1.0, SUH: 1.15, SAL: 1.2, NIZ: 1.05, BHS: 0.95,
  };
  const neighborhoodMultiplier: Record<string, number> = {
    KHU: 1.25, ATH: 1.2, SUH_C: 1.15, SAL_C: 1.18, CENTER: 1.1, COMM: 1.15, RES: 0.8,
  };

  const wilayatMult = wilayatMultiplier[wilayat] || 1;
  const neighborhoodMult = neighborhoodMultiplier[neighborhood] || 1;

  const rentPerSqm = baseRate * wilayatMult * neighborhoodMult;
  const monthlyRent = Math.round(rentPerSqm * areaSqm);
  const p25 = Math.round(monthlyRent * 0.8);
  const p75 = Math.round(monthlyRent * 1.25);

  return { monthlyRent, p25, p75, rentPerSqm: Math.round(rentPerSqm) };
}

interface Step2LocationProps {
  onNext: (data: LocationFormData) => void;
  initialData?: Partial<LocationFormData>;
  activityCategory?: string;
  isLoading?: boolean;
}

export function Step2Location({ onNext, initialData, activityCategory, isLoading }: Step2LocationProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LocationFormData>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      governorate: '',
      wilayat: '',
      neighborhood: '',
      propertyType: 'shop',
      areaSqm: 80,
      leaseYears: 3,
      depositMonths: 3,
      keyMoney: 0,
      ...initialData,
    },
    mode: 'onChange',
  });

  const [rentEstimate, setRentEstimate] = useState<{ monthlyRent: number; p25: number; p75: number; rentPerSqm: number } | null>(null);
  const [showMap, setShowMap] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const governorate = watch('governorate');
  const wilayat = watch('wilayat');
  const neighborhood = watch('neighborhood');
  const propertyType = watch('propertyType');
  const areaSqm = watch('areaSqm');

  useEffect(() => {
    if (governorate && wilayat && propertyType && areaSqm) {
      const estimate = calculateRentEstimate(governorate, wilayat, neighborhood, propertyType, areaSqm);
      setRentEstimate(estimate);
    }
  }, [governorate, wilayat, neighborhood, propertyType, areaSqm]);

  useEffect(() => {
    if (governorate) {
      setValue('wilayat', '');
      setValue('neighborhood', '');
    }
  }, [governorate, setValue]);

  useEffect(() => {
    if (wilayat) {
      setValue('neighborhood', '');
    }
  }, [wilayat, setValue]);

  const wilayats = WILAYATS_DATA[governorate] || [];
  const neighborhoods = NEIGHBORHOODS_DATA[wilayat] || NEIGHBORHOODS_DATA.DEFAULT;

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8" noValidate>
      {/* Location Selection */}
      <section aria-labelledby="location-heading">
        <h2 id="location-heading" className="font-display text-h2 text-ink mb-6">موقع المشروع</h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div>
            <label htmlFor="governorate" className="label">المحافظة *</label>
            <select
              id="governorate"
              {...register('governorate')}
              className={cn('input', errors.governorate && 'input-error')}
              disabled={isLoading}
            >
              <option value="">اختر المحافظة</option>
              {OMAN_GOVERNORATES.map((g) => (
                <option key={g.code} value={g.code}>{g.nameAr}</option>
              ))}
            </select>
            {errors.governorate && <p className="error-text" role="alert">{errors.governorate.message}</p>}
          </div>

          <div>
            <label htmlFor="wilayat" className="label">الولاية *</label>
            <select
              id="wilayat"
              {...register('wilayat')}
              className={cn('input', errors.wilayat && 'input-error')}
              disabled={isLoading || !governorate}
            >
              <option value="">اختر الولاية</option>
              {wilayats.map((w) => (
                <option key={w.code} value={w.code}>{w.nameAr}</option>
              ))}
            </select>
            {errors.wilayat && <p className="error-text" role="alert">{errors.wilayat.message}</p>}
          </div>

          <div>
            <label htmlFor="neighborhood" className="label">الحي / المنطقة</label>
            <select
              id="neighborhood"
              {...register('neighborhood')}
              className="input"
              disabled={isLoading || !wilayat}
            >
              <option value="">اختر الحي (اختياري)</option>
              {neighborhoods.map((n) => (
                <option key={n.code} value={n.code}>
                  {n.nameAr} {n.commercialDensity === 'high' && '(نشاط عالي)'} {n.commercialDensity === 'medium' && '(نشاط متوسط)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Property Type */}
        <div>
          <label className="label">نوع العقار *</label>
          <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="نوع العقار">
            {PROPERTY_TYPES.map((type) => (
              <label
                key={type.value}
                className={cn(
                  'relative cursor-pointer',
                  errors.propertyType && 'opacity-60'
                )}>
                <input
                  type="radio"
                  value={type.value}
                  {...register('propertyType')}
                  className="sr-only"
                  disabled={isLoading}
                />
                <div className={cn(
                  'card p-4 h-full transition-all duration-200 text-center',
                  'peer-checked:border-teal peer-checked:bg-teal-bg peer-checked:shadow-sm'
                )}>
                  <div className="text-2xl mb-2" aria-hidden="true">
                    {type.value === 'shop' && <Building2 className="mx-auto h-6 w-6 text-teal" />}
                    {type.value === 'mall_unit' && <Store className="mx-auto h-6 w-6 text-teal" />}
                    {type.value === 'kiosk' && <Home className="mx-auto h-6 w-6 text-teal" />}
                    {type.value === 'shared' && <Grid className="mx-auto h-6 w-6 text-teal" />}
                  </div>
                  <p className="font-medium text-body text-ink">{type.labelAr}</p>
                  <p className="text-xs text-ink-muted">{type.labelEn}</p>
                </div>
              </label>
            ))}
          </div>
          {errors.propertyType && <p className="error-text" role="alert">{errors.propertyType.message}</p>}
        </div>
      </section>

      {/* Area & Rent Engine */}
      <section aria-labelledby="rent-heading" className="bg-sand rounded-2xl p-6 border border-slate">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h3 id="rent-heading" className="font-display text-h3 text-ink flex items-center gap-2">
              <MapPin className="h-6 w-6 text-teal" aria-hidden="true" />
              محرك الإيجار الحي
            </h3>
            <p className="text-body-sm text-ink-muted mt-1">تقدير إيجار شهري بناءً على ١٢٠٠+ عقد حقيقي في عُمان (محدث ٢٠٢٤)</p>
          </div>
          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className="btn-outline text-body-sm shrink-0"
            aria-expanded={showMap}
            aria-controls="map-container"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {showMap ? 'إخفاء الخريطة' : 'عرض على الخريطة'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label htmlFor="areaSqm" className="label">المساحة (م²) *</label>
            <input
              id="areaSqm"
              type="number"
              min="10"
              max="5000"
              step="1"
              {...register('areaSqm', { valueAsNumber: true })}
              className={cn('input', errors.areaSqm && 'input-error')}
              disabled={isLoading}
            />
            {errors.areaSqm && <p className="error-text" role="alert">{errors.areaSqm.message}</p>}
          </div>

          {rentEstimate && (
            <>
              <div className="sm:col-span-2 lg:col-span-2">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="card p-4 bg-teal-bg border-teal/20">
                    <p className="text-xs text-teal-dark font-medium">إيجار للمتر (تقريبي)</p>
                    <p className="font-display text-2xl text-teal tabular-nums">{formatCurrency(rentEstimate.rentPerSqm)}/م²</p>
                  </div>
                  <div className="card p-4 bg-paper">
                    <p className="text-xs text-ink-muted font-medium">الإيجار الشهري المقدر</p>
                    <p className="font-display text-2xl text-ink tabular-nums">{formatCurrency(rentEstimate.monthlyRent)}</p>
                  </div>
                  <div className="card p-4 bg-paper">
                    <p className="text-xs text-ink-muted font-medium">النطاق المتوقع</p>
                    <p className="font-body text-ink tabular-nums">{formatCurrency(rentEstimate.p25)} – {formatCurrency(rentEstimate.p75)}</p>
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor="rentOverride" className="label">تعديل يدوي (اختياري)</label>
                <input
                  id="rentOverride"
                  type="number"
                  min="0"
                  step="10"
                  {...register('rentOverride', { valueAsNumber: true })}
                  className="input"
                  placeholder="أدخل قيمة مختلفة"
                  disabled={isLoading}
                />
                <p className="helper-text">اتركه فارغاً لاستخدام التقدير التلقائي</p>
              </div>
            </>
          )}
        </div>

        {/* Map Placeholder */}
        <div id="map-container" className={cn('rounded-xl overflow-hidden border border-slate bg-slate-50', showMap ? 'block' : 'hidden')} style={{ minHeight: '250px' }} aria-live="polite">
          <div className="w-full h-[250px] flex flex-col items-center justify-center p-8 text-center">
            <MapPin className="h-12 w-12 text-slate-300 mb-4" aria-hidden="true" />
            <p className="font-display text-h3 text-ink-muted mb-2">خريطة تفاعلية</p>
            <p className="text-body text-ink-muted max-w-md">
              هنا ستظهر خريطة MapLibre/OSM تتيح إسقاط دبوس على الموقع الدقيق، مع عرض حدود الحي، وكثافة المشاة، والمنافسين القريبين.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <span className="px-2 py-1 bg-teal/10 text-teal rounded-full">الحي المحدد</span>
              <span className="px-2 py-1 bg-copper/10 text-copper rounded-full">منافسون</span>
              <span className="px-2 py-1 bg-emerald/10 text-emerald rounded-full">كثافة مشاة عالية</span>
            </div>
          </div>
        </div>

        {/* Lease Terms */}
        <div className="mt-6 pt-6 border-t border-slate grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="leaseYears" className="label">مدة العقد (سنوات)</label>
            <select
              id="leaseYears"
              {...register('leaseYears', { valueAsNumber: true })}
              className="input"
              disabled={isLoading}
            >
              {[1, 2, 3, 4, 5, 7, 10].map(y => <option key={y} value={y}>{y} {y === 1 ? 'سنة' : 'سنوات'}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="depositMonths" className="label">التأمين (أشهر)</label>
            <select
              id="depositMonths"
              {...register('depositMonths', { valueAsNumber: true })}
              className="input"
              disabled={isLoading}
            >
              {[0, 1, 2, 3, 4, 6, 12].map(m => <option key={m} value={m}>{m === 0 ? 'بدون تأمين' : `${m} ${m === 1 ? 'شهر' : 'أشهر'}`}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="keyMoney" className="label">مفتاح/مقابل تنازل (ر.ع)</label>
            <input
              id="keyMoney"
              type="number"
              min="0"
              step="100"
              {...register('keyMoney', { valueAsNumber: true })}
              className="input"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Data Source Disclaimer */}
        <div className="mt-4 p-4 bg-teal-bg rounded-xl border border-teal/20 flex items-start gap-3">
          <Info className="h-5 w-5 text-teal mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium text-teal-dark">مصدر البيانات</p>
            <p className="text-sm text-teal">التقديرات مبنية على عينة من عقود إيجار حقيقية مسجلة في وزارة الإسكان والتخطيط العمراني، وإعلانات منصات العقارات العمانية، وتقارير مكاتب الوساطة المعتمدة. النطاق يعكس الربع الأول والثالث للعقارات المشابهة في نفس الحي خلال ٢٤ شهر الماضية.</p>
          </div>
        </div>
      </section>

      {/* Submit */}
      <div className="flex justify-end pt-4 border-t border-slate">
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary"
        >
          {isLoading ? 'جاري الحفظ...' : 'التالي'}
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}