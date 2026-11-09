// src/components/wizard/Step3Capex.tsx
'use client';

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, ChevronDown, Calculator } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/lib/utils';

const CAPEX_CATEGORIES = [
  { id: 'fitout', labelAr: 'الديكورات والتشطيبات', labelEn: 'Fit-out & Finishes', icon: '🎨', perSqm: true },
  { id: 'equipment', labelAr: 'المعدات والآلات', labelEn: 'Equipment & Machinery', icon: '⚙️', perSqm: false },
  { id: 'furniture', labelAr: 'الأثاث والتجهيزات', labelEn: 'Furniture & Fixtures', icon: '🪑', perSqm: false },
  { id: 'licenses', labelAr: 'التراخيص والرسوم الحكومية', labelEn: 'Licenses & Government Fees', icon: '📋', perSqm: false },
  { id: 'opening_stock', labelAr: 'مخزون الافتتاح', labelEn: 'Opening Inventory', icon: '📦', perSqm: false },
  { id: 'working_capital', labelAr: 'رأس المال العامل (٣ أشهر)', labelEn: 'Working Capital (3 months)', icon: '💰', perSqm: false },
  { id: 'other', labelAr: 'أخرى', labelEn: 'Other', icon: '📌', perSqm: false },
] as const;

const capexItemSchema = z.object({
  id: z.string(),
  category: z.string(),
  nameAr: z.string().min(1, 'الاسم مطلوب'),
  nameEn: z.string().optional(),
  quantity: z.number().min(0.01, 'الكمية يجب أن تكون أكبر من صفر'),
  unit: z.string().default('piece'),
  unitPrice: z.number().min(0, 'السعر لا يمكن أن يكون سالباً'),
  totalPrice: z.number(),
  source: z.string().optional(),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

const capexSchema = z.object({
  items: z.array(capexItemSchema).min(1, 'أضف بند تكلفة واحد على الأقل'),
  areaSqm: z.number().optional(),
});

type CapexFormData = z.infer<typeof capexSchema>;
type CapexItem = z.infer<typeof capexItemSchema>;

const DEFAULT_ITEMS: Omit<CapexItem, 'id'>[] = [
  { category: 'fitout', nameAr: 'ديكورات وتشطيبات داخلية', nameEn: 'Interior Fit-out', quantity: 1, unit: 'م²', unitPrice: 180, totalPrice: 0, source: 'benchmark', supplier: '', notes: 'شامل الكهرباء، السباكة، التكييف، الأرضيات، الدهانات' },
  { category: 'equipment', nameAr: 'آلة إسبريسو (مجموعتين)', nameEn: 'Espresso Machine (2-group)', quantity: 1, unit: 'قطعة', unitPrice: 8500, totalPrice: 0, source: 'quote', supplier: 'بخاري للتجهيزات', notes: 'نوفا سيمونيللي / لا مارزوكو' },
  { category: 'equipment', nameAr: 'مطحنة قهوة تجارية', nameEn: 'Commercial Coffee Grinder', quantity: 2, unit: 'قطعة', unitPrice: 1200, totalPrice: 0, source: 'quote', supplier: '', notes: 'ماهر كونيج / أنفيما' },
  { category: 'equipment', nameAr: 'ثلاجة عرض حلويات', nameEn: 'Pastry Display Fridge', quantity: 1, unit: 'قطعة', unitPrice: 2800, totalPrice: 0, source: 'benchmark', supplier: '', notes: '١٢٠ سم، زجاج منحني' },
  { category: 'equipment', nameAr: 'صانع ثلج', nameEn: 'Ice Maker', quantity: 1, unit: 'قطعة', unitPrice: 1500, totalPrice: 0, source: 'benchmark', supplier: '', notes: 'إنتاج ٥٠ كجم/يوم' },
  { category: 'furniture', nameAr: 'طاولات وكراسي (٣٠ مقعد)', nameEn: 'Tables & Chairs (30 seats)', quantity: 30, unit: 'مقعد', unitPrice: 350, totalPrice: 0, source: 'benchmark', supplier: 'الأثاث الحديث', notes: 'خشب صلب، قماش مقاوم للبقع' },
  { category: 'furniture', nameAr: 'كنب ومنطقة استرخاء', nameEn: 'Sofas & Lounge Area', quantity: 1, unit: 'مجموعة', unitPrice: 4500, totalPrice: 0, source: 'quote', supplier: '', notes: '٣ كنبات + ٢ كرسي استرخاء + طاولات قهوة' },
  { category: 'licenses', nameAr: 'سجل تجاري ورخصة بلدية', nameEn: 'Commercial Register & Municipal License', quantity: 1, unit: 'رسوم', unitPrice: 1200, totalPrice: 0, source: 'gov', supplier: '', notes: 'رسوم وزارة التجارة والصناعة + البلدية' },
  { category: 'licenses', nameAr: 'موافقة الدفاع المدني', nameEn: 'Civil Defense Approval', quantity: 1, unit: 'رسوم', unitPrice: 300, totalPrice: 0, source: 'gov', supplier: '', notes: 'فحص السلامة + شهادة' },
  { category: 'licenses', nameAr: 'بطاقات صحية للعمالة', nameEn: 'Health Cards for Staff', quantity: 8, unit: 'بطاقة', unitPrice: 50, totalPrice: 0, source: 'gov', supplier: '', notes: 'رسوم وزارة الصحة' },
  { category: 'opening_stock', nameAr: 'بن أخضر (٣٠ كجم)', nameEn: 'Green Coffee (30kg)', quantity: 30, unit: 'كجم', unitPrice: 18, totalPrice: 0, source: 'quote', supplier: 'بن اليمن / بن أثيوبيا', notes: 'درجة 스페셜تي، متنوع' },
  { category: 'opening_stock', nameAr: 'حليب طازج، بدائل، شرابات', nameEn: 'Milk, Alternatives, Syrups', quantity: 1, unit: 'مخزون', unitPrice: 800, totalPrice: 0, source: 'estimate', supplier: '', notes: 'ألبان المراعي، حليب شوفان، شرابات مونين' },
  { category: 'opening_stock', nameAr: 'حلويات ومخبوزات', nameEn: 'Pastries & Baked Goods', quantity: 1, unit: 'مخزون', unitPrice: 1200, totalPrice: 0, source: 'quote', supplier: 'مخبز الوادي', notes: 'كرواسون، كيك، كوكيز - توريد يومي' },
  { category: 'working_capital', nameAr: 'رأس مال عامل (٣ أشهر تشغيل)', nameEn: 'Working Capital (3 Months Opex)', quantity: 1, unit: 'مبلغ', unitPrice: 28800, totalPrice: 0, source: 'calculated', supplier: '', notes: 'محسوب آلياً من خطوة التكاليف التشغيلية' },
];

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

interface Step3CapexProps {
  onNext: (data: CapexFormData) => void;
  initialData?: Partial<CapexFormData>;
  areaSqm?: number;
  monthlyOpex?: number;
  isLoading?: boolean;
}

export function Step3Capex({ onNext, initialData, areaSqm = 80, monthlyOpex = 9850, isLoading }: Step3CapexProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CapexFormData>({
    resolver: zodResolver(capexSchema),
    defaultValues: {
      items: initialData?.items?.length ? initialData.items : DEFAULT_ITEMS.map(item => ({
        ...item,
        id: generateId(),
        totalPrice: item.quantity * item.unitPrice,
      })),
      areaSqm,
    },
    mode: 'onChange',
  });

  const { fields, append, remove, move } = useFieldArray({ control, name: 'items' });
  const items = watch('items') || [];

  // Calculate totals
  const categoryTotals = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  const grandTotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const fitoutTotal = categoryTotals.fitout || 0;
  const fitoutPerSqm = areaSqm ? fitoutTotal / areaSqm : 0;

  const handleQuantityChange = (index: number, value: number) => {
    const item = items[index];
    if (item) {
      setValue(`items.${index}.quantity`, value);
      setValue(`items.${index}.totalPrice`, value * item.unitPrice);
    }
  };

  const handleUnitPriceChange = (index: number, value: number) => {
    const item = items[index];
    if (item) {
      setValue(`items.${index}.unitPrice`, value);
      setValue(`items.${index}.totalPrice`, item.quantity * value);
    }
  };

  const handleAddItem = (category: string) => {
    const categoryInfo = CAPEX_CATEGORIES.find(c => c.id === category);
    append({
      id: generateId(),
      category,
      nameAr: '',
      nameEn: '',
      quantity: 1,
      unit: categoryInfo?.perSqm ? 'م²' : 'قطعة',
      unitPrice: 0,
      totalPrice: 0,
      source: 'user_input',
      supplier: '',
      notes: '',
    });
  };

  const getCategoryInfo = (categoryId: string) => CAPEX_CATEGORIES.find(c => c.id === categoryId);

  const renderCategorySection = (categoryId: string) => {
    const categoryInfo = getCategoryInfo(categoryId);
    if (!categoryInfo) return null;

    const categoryItems = items.filter(item => item.category === categoryId);
    const total = categoryTotals[categoryId] || 0;

    return (
      <details key={categoryId} className="card overflow-hidden" defaultOpen>
        <summary className="flex items-center justify-between p-4 cursor-pointer list-none bg-sand/50 border-b border-slate">
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">{categoryInfo.icon}</span>
            <div>
              <h4 className="font-medium text-body text-ink">{categoryInfo.labelAr}</h4>
              <p className="text-xs text-ink-muted">{categoryInfo.labelEn}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-h3 text-ink tabular-nums">{formatCurrency(total)}</span>
            {categoryId === 'fitout' && areaSqm > 0 && (
              <span className="text-body-sm text-ink-muted">({formatNumber(fitoutPerSqm)} ر.ع/م²)</span>
            )}
            <ChevronDown className="h-5 w-5 text-ink-muted transition-transform peer-open:rotate-180" aria-hidden="true" />
          </div>
        </summary>

        <div className="p-4 space-y-3">
          {categoryItems.map((item, itemIndex) => {
            const globalIndex = items.findIndex(i => i.id === item.id);
            return (
              <div key={item.id} className="card p-3 bg-paper border-slate/50 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={item.nameAr}
                    onChange={(e) => setValue(`items.${globalIndex}.nameAr`, e.target.value)}
                    placeholder="اسم البند بالعربية"
                    className="input py-2 text-sm font-medium bg-transparent border-none focus:ring-0 focus:border-transparent"
                    disabled={isLoading}
                  />
                  {item.nameEn && (
                    <input
                      type="text"
                      value={item.nameEn}
                      onChange={(e) => setValue(`items.${globalIndex}.nameEn`, e.target.value)}
                      placeholder="Name in English"
                      className="input py-1.5 text-xs mt-1 bg-transparent border-slate/30 focus:ring-0"
                      disabled={isLoading}
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 sm:w-48">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(globalIndex, parseFloat(e.target.value) || 0)}
                    className="input py-2 text-sm w-20 tabular-nums"
                    disabled={isLoading}
                    aria-label="الكمية"
                  />
                  <select
                    value={item.unit}
                    onChange={(e) => setValue(`items.${globalIndex}.unit`, e.target.value)}
                    className="input py-2 text-sm w-28"
                    disabled={isLoading}
                    aria-label="الوحدة"
                  >
                    <option value="piece">قطعة</option>
                    <option value="sqm">م²</option>
                    <option value="seat">مقعد</option>
                    <option value="set">مجموعة</option>
                    <option value="kg">كجم</option>
                    <option value="month">شهر</option>
                    <option value="lump">مبلغ إجمالي</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 sm:w-56">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.unitPrice}
                    onChange={(e) => handleUnitPriceChange(globalIndex, parseFloat(e.target.value) || 0)}
                    className="input py-2 text-sm flex-1 tabular-nums"
                    disabled={isLoading}
                    aria-label="سعر الوحدة"
                    placeholder="سعر الوحدة"
                  />
                  <span className="text-body-sm text-ink-muted whitespace-nowrap">ر.ع</span>
                </div>

                <div className="flex items-center gap-2 sm:w-52">
                  <span className="font-display text-lg text-ink tabular-nums whitespace-nowrap">{formatCurrency(item.totalPrice)}</span>
                  <span className="text-body-sm text-ink-muted">إجمالي</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => remove(globalIndex)}
                    className="btn-ghost p-2 text-rose hover:bg-rose/10"
                    aria-label="حذف البند"
                    disabled={isLoading}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => handleAddItem(categoryId)}
            className="btn-outline w-full justify-center gap-2"
            disabled={isLoading}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            إضافة بند
          </button>
        </div>
      </details>
    );
  };

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8" noValidate>
      <section aria-labelledby="capex-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="capex-heading" className="font-display text-h2 text-ink">التكاليف الرأسمالية (CapEx)</h2>
          <div className="card p-4 bg-teal-bg border-teal/20 min-w-[200px] text-center">
            <p className="text-xs text-teal-dark font-medium">إجمالي CapEx</p>
            <p className="font-display text-2xl text-teal tabular-nums">{formatCurrency(grandTotal)}</p>
          </div>
        </div>

        <div className="space-y-4" role="list" aria-label="فئات التكاليف الرأسمالية">
          {CAPEX_CATEGORIES.map(cat => renderCategorySection(cat.id))}
        </div>

        {/* Summary Table */}
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>الفئة</th>
                <th className="text-left">الإجمالي (ر.ع)</th>
                <th className="text-left">% من الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {CAPEX_CATEGORIES.map(cat => {
                const total = categoryTotals[cat.id] || 0;
                return total > 0 && (
                  <tr key={cat.id}>
                    <td className="flex items-center gap-2">
                      <span aria-hidden="true">{cat.icon}</span>
                      <span>{cat.labelAr}</span>
                    </td>
                    <td className="tabular-nums font-medium">{formatCurrency(total)}</td>
                    <td className="text-ink-muted">{grandTotal > 0 ? formatNumber((total / grandTotal) * 100, 'ar-OM') : '0'}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td className="font-display text-h3">الإجمالي</td>
                <td className="font-display text-h3 tabular-nums">{formatCurrency(grandTotal)}</td>
                <td className="font-display text-h3">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Working Capital Note */}
        {areaSqm && monthlyOpex && (
          <div className="card p-4 bg-copper-bg border-copper/20 flex items-start gap-3">
            <Calculator className="h-5 w-5 text-copper mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium text-copper-dark">رأس المال العامل محسوب آلياً</p>
              <p className="text-sm text-copper mt-1">
                بناءً على تكاليف تشغيلية شهرية تقدر بـ {formatCurrency(monthlyOpex)}، فإن ٣ أشهر تشغيل = {formatCurrency(monthlyOpex * 3)}.
                هذا المبلغ مضاف كبند في فئة "رأس المال العامل" أعلاه.
              </p>
            </div>
          </div>
        )}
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