// src/components/wizard/Step4Opex.tsx
'use client';

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, ChevronDown, Users, Building2, Zap, Truck, Megaphone, Wrench, Info } from 'lucide-react';
import { cn, formatCurrency, formatNumber } from '@/lib/utils';

const OPEX_CATEGORIES = [
  { id: 'rent', labelAr: 'الإيجار', labelEn: 'Rent', icon: Building2, fixed: true, color: 'bg-blue-50 border-blue-200' },
  { id: 'salaries', labelAr: 'الرواتب والأجور', labelEn: 'Salaries & Wages', icon: Users, fixed: false, color: 'bg-emerald-50 border-emerald-200', hasDetail: true },
  { id: 'utilities', labelAr: 'الفواتير (كهرباء، ماء، إنترنت)', labelEn: 'Utilities', icon: Zap, fixed: false, color: 'bg-amber-50 border-amber-200' },
  { id: 'cogs', labelAr: 'تكلفة البضاعة المباعة (COGS)', labelEn: 'Cost of Goods Sold', icon: Truck, fixed: false, color: 'bg-orange-50 border-orange-200', variable: true },
  { id: 'marketing', labelAr: 'التسويق والإعلان', labelEn: 'Marketing & Advertising', icon: Megaphone, fixed: false, color: 'bg-purple-50 border-purple-200', variable: true },
  { id: 'maintenance', labelAr: 'الصيانة والتنظيف', labelEn: 'Maintenance & Cleaning', icon: Wrench, fixed: false, color: 'bg-slate-50 border-slate-200' },
  { id: 'insurance', labelAr: 'التأمين', labelEn: 'Insurance', icon: Info, fixed: true, color: 'bg-indigo-50 border-indigo-200' },
  { id: 'other', labelAr: 'مصاريف أخرى', labelEn: 'Other Expenses', icon: Info, fixed: false, color: 'bg-rose-50 border-rose-200' },
] as const;

const CALCULATION_TYPES = [
  { value: 'fixed', labelAr: 'مبلغ ثابت شهري', labelEn: 'Fixed Monthly Amount' },
  { value: 'per_sqm', labelAr: 'لكل متر مربع', labelEn: 'Per Square Meter' },
  { value: 'per_seat', labelAr: 'لكل مقعد', labelEn: 'Per Seat' },
  { value: 'pct_revenue', labelAr: 'نسبة من الإيرادات', labelEn: 'Percentage of Revenue' },
  { value: 'per_employee', labelAr: 'لكل موظف', labelEn: 'Per Employee' },
  { value: 'formula', labelAr: 'صيغة مخصصة', labelEn: 'Custom Formula' },
] as const;

const opexItemSchema = z.object({
  id: z.string(),
  category: z.string(),
  nameAr: z.string().min(1, 'الاسم مطلوب'),
  nameEn: z.string().optional(),
  calculationType: z.enum(['fixed', 'per_sqm', 'per_seat', 'pct_revenue', 'per_employee', 'formula']),
  baseValue: z.number().min(0),
  variableParams: z.record(z.unknown()).optional(),
  monthlyAmount: z.number(),
  isVariable: z.boolean(),
  notes: z.string().optional(),
});

const salaryItemSchema = z.object({
  id: z.string(),
  roleAr: z.string().min(1, 'اسم الدور مطلوب'),
  roleEn: z.string().optional(),
  headcount: z.number().int().min(1),
  omaniCount: z.number().int().min(0).default(0),
  expatCount: z.number().int().min(0).default(0),
  baseSalary: z.number().min(0),
  allowances: z.number().min(0).default(0),
  socialInsurancePct: z.number().min(0).max(50).default(11.5),
  totalMonthly: z.number(),
});

const opexSchema = z.object({
  items: z.array(opexItemSchema),
  salaries: z.array(salaryItemSchema),
  areaSqm: z.number().optional(),
  seatCount: z.number().optional(),
  employeeCount: z.number().optional(),
  projectedRevenue: z.number().optional(),
});

type OpexFormData = z.infer<typeof opexSchema>;
type OpexItem = z.infer<typeof opexItemSchema>;
type SalaryItem = z.infer<typeof salaryItemSchema>;

const DEFAULT_OPEX_ITEMS: Omit<OpexItem, 'id'>[] = [
  { category: 'rent', nameAr: 'إيجار المحل', nameEn: 'Shop Rent', calculationType: 'fixed', baseValue: 1200, variableParams: {}, monthlyAmount: 1200, isVariable: false, notes: 'من خطوة الموقع' },
  { category: 'utilities', nameAr: 'كهرباء', nameEn: 'Electricity', calculationType: 'per_sqm', baseValue: 3.5, variableParams: {}, monthlyAmount: 0, isVariable: true, notes: '٣٫٥ ر.ع/م² تقدير' },
  { category: 'utilities', nameAr: 'ماء', nameEn: 'Water', calculationType: 'fixed', baseValue: 150, variableParams: {}, monthlyAmount: 150, isVariable: false, notes: '' },
  { category: 'utilities', nameAr: 'إنترنت واتصالات', nameEn: 'Internet & Telecom', calculationType: 'fixed', baseValue: 200, variableParams: {}, monthlyAmount: 200, isVariable: false, notes: 'ألياف بصرية تجارية' },
  { category: 'cogs', nameAr: 'تكلفة البضاعة (٣٥٪ من المبيعات)', nameEn: 'COGS (35% of Revenue)', calculationType: 'pct_revenue', baseValue: 35, variableParams: { revenuePct: 0.35 }, monthlyAmount: 0, isVariable: true, notes: 'بن، حليب، حلويات، تغليف' },
  { category: 'marketing', nameAr: 'تسويق وإعلان (٥٪ من المبيعات)', nameEn: 'Marketing (5% of Revenue)', calculationType: 'pct_revenue', baseValue: 5, variableParams: { revenuePct: 0.05 }, monthlyAmount: 0, isVariable: true, notes: 'سوشيال، مؤثرين، افتتاح' },
  { category: 'maintenance', nameAr: 'صيانة معدات قهوة', nameEn: 'Coffee Equipment Maintenance', calculationType: 'fixed', baseValue: 200, variableParams: {}, monthlyAmount: 200, isVariable: false, notes: 'تنظيف يومي، صيانة دورية' },
  { category: 'maintenance', nameAr: 'تنظيف عام ومواد', nameEn: 'General Cleaning & Supplies', calculationType: 'fixed', baseValue: 400, variableParams: {}, monthlyAmount: 400, isVariable: false, notes: '' },
  { category: 'insurance', nameAr: 'تأمين المنشأة والمسؤولية', nameEn: 'Property & Liability Insurance', calculationType: 'fixed', baseValue: 150, variableParams: {}, monthlyAmount: 150, isVariable: false, notes: 'سنوي مقسم على ١٢' },
];

const DEFAULT_SALARIES: Omit<SalaryItem, 'id'>[] = [
  { roleAr: 'مدير فرع', roleEn: 'Branch Manager', headcount: 1, omaniCount: 1, expatCount: 0, baseSalary: 800, allowances: 200, socialInsurancePct: 11.5, totalMonthly: 0 },
  { roleAr: 'باريستا رئيسي', roleEn: 'Head Barista', headcount: 1, omaniCount: 0, expatCount: 1, baseSalary: 500, allowances: 100, socialInsurancePct: 11.5, totalMonthly: 0 },
  { roleAr: 'باريستا', roleEn: 'Barista', headcount: 3, omaniCount: 1, expatCount: 2, baseSalary: 350, allowances: 50, socialInsurancePct: 11.5, totalMonthly: 0 },
  { roleAr: 'كاشير/خدمة عملاء', roleEn: 'Cashier/Service', headcount: 2, omaniCount: 2, expatCount: 0, baseSalary: 300, allowances: 50, socialInsurancePct: 11.5, totalMonthly: 0 },
  { roleAr: 'عامل نظافة/مساعد', roleEn: 'Cleaner/Helper', headcount: 1, omaniCount: 0, expatCount: 1, baseSalary: 220, allowances: 30, socialInsurancePct: 11.5, totalMonthly: 0 },
];

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

interface Step4OpexProps {
  onNext: (data: OpexFormData) => void;
  initialData?: Partial<OpexFormData>;
  areaSqm?: number;
  seatCount?: number;
  projectedMonthlyRevenue?: number;
  isLoading?: boolean;
}

export function Step4Opex({ onNext, initialData, areaSqm = 80, seatCount = 30, projectedMonthlyRevenue = 12600, isLoading }: Step4OpexProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OpexFormData>({
    resolver: zodResolver(opexSchema),
    defaultValues: {
      items: initialData?.items?.length ? initialData.items : DEFAULT_OPEX_ITEMS.map(item => ({
        ...item,
        id: generateId(),
        monthlyAmount: calculateMonthlyAmount(item, areaSqm, seatCount, projectedMonthlyRevenue),
      })),
      salaries: initialData?.salaries?.length ? initialData.salaries : DEFAULT_SALARIES.map(s => ({
        ...s,
        id: generateId(),
        totalMonthly: calculateSalaryTotal(s),
      })),
      areaSqm,
      seatCount,
      employeeCount: DEFAULT_SALARIES.reduce((sum, s) => sum + s.headcount, 0),
      projectedRevenue: projectedMonthlyRevenue,
    },
    mode: 'onChange',
  });

  const { fields: opexFields, append: appendOpex, remove: removeOpex } = useFieldArray({ control, name: 'items' });
  const { fields: salaryFields, append: appendSalary, remove: removeSalary } = useFieldArray({ control, name: 'salaries' });

  const opexItems = watch('items') || [];
  const salaries = watch('salaries') || [];

  // Calculate totals
  const fixedTotal = opexItems.filter(i => !i.isVariable).reduce((sum, i) => sum + i.monthlyAmount, 0);
  const variableTotal = opexItems.filter(i => i.isVariable).reduce((sum, i) => sum + i.monthlyAmount, 0);
  const salaryTotal = salaries.reduce((sum, s) => sum + s.totalMonthly, 0);
  const grandTotal = fixedTotal + variableTotal + salaryTotal;

  function calculateMonthlyAmount(item: Omit<OpexItem, 'id'>, area: number, seats: number, revenue: number): number {
    switch (item.calculationType) {
      case 'fixed': return item.baseValue;
      case 'per_sqm': return item.baseValue * area;
      case 'per_seat': return item.baseValue * seats;
      case 'pct_revenue': return item.baseValue / 100 * revenue;
      case 'per_employee': return item.baseValue * (DEFAULT_SALARIES.reduce((sum, s) => sum + s.headcount, 0));
      default: return item.baseValue;
    }
  }

  function calculateSalaryTotal(s: Omit<SalaryItem, 'id'>): number {
    const grossPerPerson = s.baseSalary + s.allowances;
    const employerSI = grossPerPerson * (s.socialInsurancePct / 100);
    return s.headcount * (grossPerPerson + employerSI);
  }

  function recalculateItem(index: number) {
    const item = opexItems[index];
    if (!item) return;
    const amount = calculateMonthlyAmount(item, areaSqm, seatCount, projectedMonthlyRevenue);
    setValue(`items.${index}.monthlyAmount`, amount);
    setValue(`items.${index}.isVariable`, ['pct_revenue', 'per_sqm', 'per_seat', 'per_employee'].includes(item.calculationType));
  }

  function recalculateSalary(index: number) {
    const s = salaries[index];
    if (!s) return;
    const total = calculateSalaryTotal(s);
    setValue(`salaries.${index}.totalMonthly`, total);
    setValue(`salaries.${index}.expatCount`, s.headcount - s.omaniCount);
  }

  // Recalculate when dependencies change
  React.useEffect(() => {
    opexItems.forEach((_, i) => recalculateItem(i));
  }, [areaSqm, seatCount, projectedMonthlyRevenue, opexItems.length]);

  React.useEffect(() => {
    salaries.forEach((_, i) => recalculateSalary(i));
  }, [salaries.length]);

  const totalOmani = salaries.reduce((sum, s) => sum + s.omaniCount, 0);
  const totalExpat = salaries.reduce((sum, s) => sum + s.expatCount, 0);
  const totalHeadcount = salaries.reduce((sum, s) => sum + s.headcount, 0);
  const omanizationPct = totalHeadcount > 0 ? (totalOmani / totalHeadcount) * 100 : 0;

  const getCategoryInfo = (catId: string) => OPEX_CATEGORIES.find(c => c.id === catId);

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8" noValidate>
      <section aria-labelledby="opex-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="opex-heading" className="font-display text-h2 text-ink">التكاليف التشغيلية الشهرية (OpEx)</h2>
          <div className="card p-4 bg-emerald-bg border-emerald/20 min-w-[200px] text-center">
            <p className="text-xs text-emerald-dark font-medium">إجمالي OpEx شهري</p>
            <p className="font-display text-2xl text-emerald tabular-nums">{formatCurrency(grandTotal)}</p>
          </div>
        </div>

        {/* Salaries Section */}
        <details className="card overflow-hidden" defaultOpen>
          <summary className="flex items-center justify-between p-4 cursor-pointer list-none bg-emerald-50 border-b border-emerald-200">
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-emerald" aria-hidden="true" />
              <div>
                <h4 className="font-medium text-body text-ink">الرواتب والأجور (تفصيل)</h4>
                <p className="text-xs text-ink-muted">{totalHeadcount} موظف • {totalOmani} عماني • {totalExpat} وافد • تعمين: {formatNumber(omanizationPct)}%</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-display text-h3 text-emerald tabular-nums">{formatCurrency(salaryTotal)}</span>
              <ChevronDown className="h-5 w-5 text-ink-muted transition-transform peer-open:rotate-180" aria-hidden="true" />
            </div>
          </summary>

          <div className="p-4 space-y-3">
            <div className="overflow-x-auto">
              <table className="data-table min-w-[700px]">
                <thead>
                  <tr>
                    <th>الدور</th>
                    <th className="text-center">العدد</th>
                    <th className="text-center">عماني</th>
                    <th className="text-center">وافد</th>
                    <th className="text-right">الأساسي</th>
                    <th className="text-right">بدلات</th>
                    <th className="text-right">تأمين %{socialInsurancePct}</th>
                    <th className="text-right">الإجمالي/شخص</th>
                    <th className="text-right">الإجمالي الشهري</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.map((salary, index) => {
                    const gross = salary.baseSalary + salary.allowances;
                    const si = gross * (salary.socialInsurancePct / 100);
                    const perPerson = gross + si;
                    return (
                      <tr key={salary.id}>
                        <td>
                          <input
                            type="text"
                            value={salary.roleAr}
                            onChange={(e) => setValue(`salaries.${index}.roleAr`, e.target.value)}
                            className="input py-1.5 text-sm bg-transparent border-none focus:ring-0 focus:border-transparent font-medium"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-center">
                          <input
                            type="number"
                            min="1"
                            value={salary.headcount}
                            onChange={(e) => { const v = parseInt(e.target.value) || 1; setValue(`salaries.${index}.headcount`, v); recalculateSalary(index); }}
                            className="input py-1.5 text-sm w-16 mx-auto text-center tabular-nums"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-center">
                          <input
                            type="number"
                            min="0"
                            max={salary.headcount}
                            value={salary.omaniCount}
                            onChange={(e) => { const v = Math.min(parseInt(e.target.value) || 0, salary.headcount); setValue(`salaries.${index}.omaniCount`, v); setValue(`salaries.${index}.expatCount`, salary.headcount - v); recalculateSalary(index); }}
                            className="input py-1.5 text-sm w-16 mx-auto text-center tabular-nums"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-center">
                          <span className="text-body-sm text-ink-muted tabular-nums">{salary.expatCount}</span>
                        </td>
                        <td className="text-right">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={salary.baseSalary}
                            onChange={(e) => { const v = parseFloat(e.target.value) || 0; setValue(`salaries.${index}.baseSalary`, v); recalculateSalary(index); }}
                            className="input py-1.5 text-sm w-28 tabular-nums"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-right">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={salary.allowances}
                            onChange={(e) => { const v = parseFloat(e.target.value) || 0; setValue(`salaries.${index}.allowances`, v); recalculateSalary(index); }}
                            className="input py-1.5 text-sm w-24 tabular-nums"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-right">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            step="0.1"
                            value={salary.socialInsurancePct}
                            onChange={(e) => { const v = parseFloat(e.target.value) || 0; setValue(`salaries.${index}.socialInsurancePct`, v); recalculateSalary(index); }}
                            className="input py-1.5 text-sm w-24 tabular-nums"
                            disabled={isLoading}
                          />
                        </td>
                        <td className="text-right font-medium tabular-nums">{formatCurrency(perPerson)}</td>
                        <td className="text-right font-medium tabular-nums text-emerald">{formatCurrency(salary.totalMonthly)}</td>
                        <td>
                          <button type="button" onClick={() => removeSalary(index)} className="btn-ghost p-1.5 text-rose hover:bg-rose/10" disabled={isLoading} aria-label="حذف الدور"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="font-medium">الإجمالي</td>
                    <td className="text-center font-medium tabular-nums">{totalHeadcount}</td>
                    <td className="text-center font-medium tabular-nums">{totalOmani}</td>
                    <td className="text-center font-medium tabular-nums">{totalExpat}</td>
                    <td></td><td></td><td></td><td></td>
                    <td className="font-display text-h3 text-emerald tabular-nums">{formatCurrency(salaryTotal)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate">
              <button type="button" onClick={() => appendSalary({ ...DEFAULT_SALARIES[0], id: generateId(), roleAr: 'دور جديد', headcount: 1, totalMonthly: calculateSalaryTotal(DEFAULT_SALARIES[0]) })} className="btn-outline" disabled={isLoading}><Plus className="h-4 w-4" aria-hidden="true" /> إضافة دور</button>
              <div className="card p-3 bg-sand/50 flex items-center gap-4 text-sm">
                <span>معدل التعمين الكلي: <strong className={cn(omanizationPct >= 30 ? 'text-emerald' : 'text-rose')}>{formatNumber(omanizationPct)}%</strong></span>
                <span className={cn(omanizationPct >= 30 ? 'text-emerald' : 'text-rose')}>{omanizationPct >= 30 ? '✓ مستوفى للحد الأدنى (٣٠٪)' : '⚠ أقل من الحد الأدنى (٣٠٪)'}</span>
              </div>
            </div>
          </div>
        </details>

        {/* Other OpEx Categories */}
        <div className="space-y-4" role="list" aria-label="فئات التكاليف التشغيلية الأخرى">
          {OPEX_CATEGORIES.filter(c => c.id !== 'salaries').map(cat => {
            const catItems = opexItems.filter(i => i.category === cat.id);
            const catTotal = catItems.reduce((sum, i) => sum + i.monthlyAmount, 0);
            const catVariable = catItems.some(i => i.isVariable);
            const CategoryIcon = cat.icon;

            return (
              <details key={cat.id} className="card overflow-hidden" defaultOpen={cat.id === 'rent' || cat.id === 'cogs' || cat.id === 'marketing'}>
                <summary className="flex items-center justify-between p-4 cursor-pointer list-none" style={{ backgroundColor: cat.color.split(' ')[0], borderColor: cat.color.split(' ')[1] }}>
                  <div className="flex items-center gap-3">
                    <CategoryIcon className="h-6 w-6 text-teal" aria-hidden="true" />
                    <div>
                      <h4 className="font-medium text-body text-ink">{cat.labelAr}</h4>
                      <p className="text-xs text-ink-muted">{cat.labelEn}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-display text-h3 text-ink tabular-nums">{formatCurrency(catTotal)}</span>
                    {catVariable && <span className="text-xs px-2 py-0.5 bg-copper/10 text-copper rounded-full">متغير</span>}
                    <ChevronDown className="h-5 w-5 text-ink-muted transition-transform peer-open:rotate-180" aria-hidden="true" />
                  </div>
                </summary>

                <div className="p-4 space-y-3">
                  {catItems.map((item, itemIndex) => {
                    const globalIndex = opexItems.findIndex(i => i.id === item.id);
                    return (
                      <div key={item.id} className="card p-3 bg-paper border-slate/50 flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={item.nameAr}
                            onChange={(e) => setValue(`items.${globalIndex}.nameAr`, e.target.value)}
                            className="input py-2 text-sm font-medium bg-transparent border-none focus:ring-0 focus:border-transparent"
                            disabled={isLoading}
                          />
                        </div>

                        <div className="flex items-center gap-2 sm:w-40">
                          <select
                            value={item.calculationType}
                            onChange={(e) => { setValue(`items.${globalIndex}.calculationType`, e.target.value as any); recalculateItem(globalIndex); }}
                            className="input py-2 text-sm flex-1"
                            disabled={isLoading}
                          >
                            {CALCULATION_TYPES.map(t => <option key={t.value} value={t.value}>{t.labelAr}</option>)}
                          </select>
                        </div>

                        <div className="flex items-center gap-2 sm:w-40">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.baseValue}
                            onChange={(e) => { const v = parseFloat(e.target.value) || 0; setValue(`items.${globalIndex}.baseValue`, v); recalculateItem(globalIndex); }}
                            className="input py-2 text-sm flex-1 tabular-nums"
                            disabled={isLoading}
                            placeholder="القيمة الأساسية"
                          />
                        </div>

                        <div className="flex items-center gap-2 sm:w-52">
                          <span className="font-display text-lg text-ink tabular-nums whitespace-nowrap">{formatCurrency(item.monthlyAmount)}</span>
                          <span className="text-body-sm text-ink-muted">/شهر</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => removeOpex(globalIndex)} className="btn-ghost p-2 text-rose hover:bg-rose/10" disabled={isLoading} aria-label="حذف البند"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                        </div>
                      </div>
                    );
                  })}

                  <button type="button" onClick={() => appendOpex({ id: generateId(), category: cat.id, nameAr: '', nameEn: '', calculationType: 'fixed', baseValue: 0, variableParams: {}, monthlyAmount: 0, isVariable: false, notes: '' })} className="btn-outline w-full justify-center gap-2" disabled={isLoading}><Plus className="h-4 w-4" aria-hidden="true" /> إضافة بند</button>
                </div>
              </details>
            );
          })}
        </div>

        {/* Summary */}
        <div className="card overflow-hidden">
          <div className="p-4 bg-sand border-b border-slate">
            <h4 className="font-medium text-body text-ink">ملخص التكاليف التشغيلية الشهرية</h4>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>الفئة</th>
                <th className="text-right">ثابت (ر.ع)</th>
                <th className="text-right">متغير (ر.ع)</th>
                <th className="text-right">الإجمالي (ر.ع)</th>
                <th className="text-right">% من الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {OPEX_CATEGORIES.map(cat => {
                const catItems = opexItems.filter(i => i.category === cat.id);
                const catFixed = catItems.filter(i => !i.isVariable).reduce((sum, i) => sum + i.monthlyAmount, 0);
                const catVar = catItems.filter(i => i.isVariable).reduce((sum, i) => sum + i.monthlyAmount, 0);
                const catTotal = catFixed + catVar;
                if (cat.id === 'salaries') return null;
                return catTotal > 0 && (
                  <tr key={cat.id}>
                    <td className="flex items-center gap-2"><cat.icon className="h-5 w-5 text-teal" aria-hidden="true" /> {cat.labelAr}</td>
                    <td className="tabular-nums">{formatCurrency(catFixed)}</td>
                    <td className="tabular-nums text-copper">{catVar > 0 ? formatCurrency(catVar) : '—'}</td>
                    <td className="tabular-nums font-medium">{formatCurrency(catTotal)}</td>
                    <td className="text-ink-muted">{grandTotal > 0 ? formatNumber((catTotal / grandTotal) * 100) : '0'}%</td>
                  </tr>
                );
              })}
              <tr className="bg-emerald-50">
                <td className="flex items-center gap-2"><Users className="h-5 w-5 text-emerald" aria-hidden="true" /> الرواتب والأجور</td>
                <td className="tabular-nums">{formatCurrency(salaryTotal)}</td>
                <td className="text-copper">—</td>
                <td className="tabular-nums font-medium text-emerald">{formatCurrency(salaryTotal)}</td>
                <td className="text-ink-muted">{grandTotal > 0 ? formatNumber((salaryTotal / grandTotal) * 100) : '0'}%</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="font-display text-h3">الإجمالي الشهري</td>
                <td className="font-display text-h3 tabular-nums">{formatCurrency(fixedTotal + salaryTotal)}</td>
                <td className="font-display text-h3 tabular-nums text-copper">{formatCurrency(variableTotal)}</td>
                <td className="font-display text-h3 tabular-nums">{formatCurrency(grandTotal)}</td>
                <td className="font-display text-h3">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Submit */}
      <div className="flex justify-end pt-4 border-t border-slate">
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'جاري الحفظ...' : 'التالي'}
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}