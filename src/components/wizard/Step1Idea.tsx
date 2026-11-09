// src/components/wizard/Step1Idea.tsx
'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ACTIVITY_CATEGORIES } from '@/lib/utils';

const ideaSchema = z.object({
  nameAr: z.string().min(2, 'اسم المشروع مطلوب (حرفين على الأقل)').max(100),
  nameEn: z.string().max(100).optional(),
  activityCategory: z.string().min(1, 'اختر نوع النشاط'),
  activitySubtype: z.string().optional(),
  descriptionAr: z.string().min(20, 'الوصف مطلوب (٢٠ حرف على الأقل)').max(500),
  descriptionEn: z.string().max(500).optional(),
  uspAr: z.string().min(10, 'القيمة المضافة مطلوبة (١٠ حروف على الأقل)').max(300),
  uspEn: z.string().max(300).optional(),
});

type IdeaFormData = z.infer<typeof ideaSchema>;

const ACTIVITY_SUBTYPES: Record<string, { code: string; nameAr: string; nameEn: string }[]> = {
  CAFE: [
    { code: 'SPECIALTY_COFFEE', nameAr: 'قهوة مختصة', nameEn: 'Specialty Coffee' },
    { code: 'CAFE_BAKERY', nameAr: 'كافيه وحلويات', nameEn: 'Cafe & Bakery' },
    { code: 'CAFE_WORKSPACE', nameAr: 'كافيه للعمل والدراسة', nameEn: 'Workspace Cafe' },
    { code: 'TRADITIONAL', nameAr: 'مقهى تراثي', nameEn: 'Traditional Cafe' },
  ],
  RESTAURANT: [
    { code: 'FINE_DINING', nameAr: 'مطعم فاخر', nameEn: 'Fine Dining' },
    { code: 'CASUAL', nameAr: 'مطعم كاجوال', nameEn: 'Casual Dining' },
    { code: 'FAST_FOOD', nameAr: 'وجبات سريعة', nameEn: 'Fast Food' },
    { code: 'ETHNIC', nameAr: 'مطبخ عالمي', nameEn: 'Ethnic Cuisine' },
  ],
  SALON: [
    { code: 'UNISEX', nameAr: 'صالون رجالي/نسائي', nameEn: 'Unisex Salon' },
    { code: 'LADIES_ONLY', nameAr: 'صالون نسائي', nameEn: 'Ladies Only' },
    { code: 'BARBERSHOP', nameAr: 'حلاقة رجالية', nameEn: 'Barbershop' },
    { code: 'SPA', nameAr: 'سبا وعناية', nameEn: 'Spa & Wellness' },
  ],
  RETAIL: [
    { code: 'CLOTHING', nameAr: 'ملابس وأزياء', nameEn: 'Clothing & Fashion' },
    { code: 'ELECTRONICS', nameAr: 'إلكترونيات', nameEn: 'Electronics' },
    { code: 'GROCERY', nameAr: 'بقالة/سوبرماركت', nameEn: 'Grocery' },
    { code: 'GIFTS', nameAr: 'هدايا وإكسسوارات', nameEn: 'Gifts & Accessories' },
  ],
  CLOUD_KITCHEN: [
    { code: 'MULTI_BRAND', nameAr: 'علامات تجارية متعددة', nameEn: 'Multi-brand' },
    { code: 'SINGLE_CONCEPT', nameAr: 'مفهوم واحد', nameEn: 'Single Concept' },
    { code: 'VIRTUAL_BRAND', nameAr: 'علامة افتراضية', nameEn: 'Virtual Brand' },
  ],
  GENERAL: [
    { code: 'WHOLESALE', nameAr: 'جملة', nameEn: 'Wholesale' },
    { code: 'DISTRIBUTION', nameAr: 'توزيع', nameEn: 'Distribution' },
    { code: 'IMPORT_EXPORT', nameAr: 'استيراد/تصدير', nameEn: 'Import/Export' },
  ],
};

interface Step1IdeaProps {
  onNext: (data: IdeaFormData) => void;
  initialData?: Partial<IdeaFormData>;
  isLoading?: boolean;
}

export function Step1Idea({ onNext, initialData, isLoading }: Step1IdeaProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IdeaFormData>({
    resolver: zodResolver(ideaSchema),
    defaultValues: {
      nameAr: '',
      nameEn: '',
      activityCategory: '',
      activitySubtype: '',
      descriptionAr: '',
      descriptionEn: '',
      uspAr: '',
      uspEn: '',
      ...initialData,
    },
    mode: 'onChange',
  });

  const selectedCategory = watch('activityCategory');
  const subtypes = ACTIVITY_SUBTYPES[selectedCategory] || [];

  useEffect(() => {
    if (selectedCategory && !subtypes.find(s => s.code === watch('activitySubtype'))) {
      setValue('activitySubtype', '');
    }
  }, [selectedCategory, subtypes, watch, setValue]);

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8" noValidate>
      {/* Project Name */}
      <section aria-labelledby="name-heading">
        <h2 id="name-heading" className="font-display text-h2 text-ink mb-6">هوية المشروع</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="nameAr" className="label">اسم المشروع (بالعربية) *</label>
            <input
              id="nameAr"
              type="text"
              placeholder="مثال: مقهى الوادي"
              {...register('nameAr')}
              className={cn('input', errors.nameAr && 'input-error')}
              disabled={isLoading}
            />
            {errors.nameAr && <p className="error-text" role="alert">{errors.nameAr.message}</p>}
          </div>
          <div>
            <label htmlFor="nameEn" className="label">اسم المشروع (بالإنجليزية)</label>
            <input
              id="nameEn"
              type="text"
              placeholder="Example: Al Wadi Cafe"
              {...register('nameEn')}
              className="input"
              disabled={isLoading}
            />
          </div>
        </div>
      </section>

      {/* Activity Category */}
      <section aria-labelledby="activity-heading">
        <h2 id="activity-heading" className="font-display text-h2 text-ink mb-6">نوع النشاط</h2>
        <div className="space-y-4">
          <label className="label">الفئة الرئيسية *</label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3" role="radiogroup" aria-label="فئة النشاط">
            {ACTIVITY_CATEGORIES.map((cat) => (
              <label
                key={cat.code}
                className={cn(
                  'relative cursor-pointer',
                  errors.activityCategory && 'opacity-60'
                )}>
                <input
                  type="radio"
                  value={cat.code}
                  {...register('activityCategory')}
                  className="sr-only"
                  disabled={isLoading}
                />
                <div className={cn(
                  'card p-4 text-center h-full transition-all duration-200',
                  'peer-checked:border-teal peer-checked:bg-teal-bg peer-checked:shadow-sm'
                )}>
                  <div className="text-3xl mb-2" aria-hidden="true">
                    {cat.code === 'CAFE' && '☕'}
                    {cat.code === 'RESTAURANT' && '🍽️'}
                    {cat.code === 'SALON' && '✂️'}
                    {cat.code === 'RETAIL' && '🛍️'}
                    {cat.code === 'CLOUD_KITCHEN' && '☁️'}
                    {cat.code === 'GENERAL' && '📦'}
                  </div>
                  <p className="font-medium text-body text-ink">{cat.nameAr}</p>
                  <p className="text-xs text-ink-muted">{cat.nameEn}</p>
                </div>
              </label>
            ))}
          </div>
          {errors.activityCategory && <p className="error-text" role="alert">{errors.activityCategory.message}</p>}

          {selectedCategory && subtypes.length > 0 && (
            <div>
              <label className="label">النوع الفرعي</label>
              <select
                {...register('activitySubtype')}
                className="input"
                disabled={isLoading}
              >
                <option value="">اختر النوع الفرعي</option>
                {subtypes.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.nameAr} ({sub.nameEn})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Description */}
      <section aria-labelledby="desc-heading">
        <h2 id="desc-heading" className="font-display text-h2 text-ink mb-6">الوصف والقيمة المضافة</h2>
        <div className="space-y-6">
          <div>
            <label htmlFor="descriptionAr" className="label flex items-center gap-1">
              الوصف المختصر (يظهر في الملخص التنفيذي) *
              <HelpCircle className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            </label>
            <textarea
              id="descriptionAr"
              rows={4}
              placeholder="صف مشروعك في جملتين: ما الذي تقدمه؟ ولمن؟ وما الذي يميزك؟"
              {...register('descriptionAr')}
              className={cn('input min-h-[100px] resize-y', errors.descriptionAr && 'input-error')}
              disabled={isLoading}
            />
            {errors.descriptionAr && <p className="error-text" role="alert">{errors.descriptionAr.message}</p>}
            <p className="helper-text">هذا الوصف سيظهر في الملخص التنفيذي للتقرير.</p>
          </div>

          <div>
            <label htmlFor="uspAr" className="label flex items-center gap-1">
              القيمة المضافة الفريدة (USP) *
              <Sparkles className="h-4 w-4 text-copper" aria-hidden="true" />
            </label>
            <textarea
              id="uspAr"
              rows={3}
              placeholder="ما الذي يجعلك مختلفاً عن المنافسين؟ مثال: أول كافيه في صحار بتحميص قهوة محلي يومي"
              {...register('uspAr')}
              className={cn('input min-h-[80px] resize-y', errors.uspAr && 'input-error')}
              disabled={isLoading}
            />
            {errors.uspAr && <p className="error-text" role="alert">{errors.uspAr.message}</p>}
            <p className="helper-text">عبارة واحدة تشرح لماذا يختارك العميل على غيرك.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="descriptionEn" className="label">الوصف بالإنجليزية</label>
              <textarea
                id="descriptionEn"
                rows={4}
                {...register('descriptionEn')}
                className="input min-h-[100px] resize-y"
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="uspEn" className="label">القيمة المضافة بالإنجليزية</label>
              <textarea
                id="uspEn"
                rows={3}
                {...register('uspEn')}
                className="input min-h-[80px] resize-y"
                disabled={isLoading}
              />
            </div>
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
          {isLoading ? (
            <>
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              جاري الحفظ...
            </>
          ) : (
            <>
              التالي
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}