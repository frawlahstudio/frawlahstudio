// src/components/wizard/Step5Revenue.tsx
'use client';

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, TrendingUp, BarChart3, Target } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/lib/utils';

const revenueStreamSchema = z.object({
  id: z.string(),
  nameAr: z.string().min(1, 'اسم المصدر مطلوب'),
  nameEn: z.string().optional(),
  streamType: z.enum(['primary', 'secondary', 'seasonal']),
  pricingModel: z.enum(['per_transaction', 'subscription', 'rental']),
  avgTicket: z.number().min(0, 'متوسط الفاتورة مطلوب'),
  dailyVolume: z.number().int().min(0, 'الحجم اليومي مطلوب'),
  monthlyVolume: z.number().int().min(0),
  seasonalFactor: z.number().min(0.1).max(3).default(1),
  cogsPct: z.number().min(0).max(100).default(35),
});

const scenarioSchema = z.object({
  id: z.string(),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  year1Growth: z.number().default(0),
  year2Growth: z.number().default(0),
  year3Growth: z.number().default(0),
  year4Growth: z.number().default(0),
  year5Growth: z.number().default(0),
  isDefault: z.boolean().default(false),
});

const revenueSchema = z.object({
  streams: z.array(revenueStreamSchema).min(1, 'أضف مصدر إيرادات واحد على الأقل'),
  scenarios: z.array(scenarioSchema).min(1, 'حدد سيناريو واحد على الأقل'),
  seatCount: z.number().int().min(1).optional(),
  operatingDays: z.number().int().min(1).max(31).default(30),
});

type RevenueFormData = z.infer<typeof revenueSchema>;
type RevenueStream = z.infer<typeof revenueStreamSchema>;
type Scenario = z.infer<typeof scenarioSchema>;

const DEFAULT_STREAMS: Omit<RevenueStream, 'id'>[] = [
  { nameAr: 'مبيعات القهوة والمشروبات', nameEn: 'Coffee & Beverage Sales', streamType: 'primary', pricingModel: 'per_transaction', avgTicket: 3.5, dailyVolume: 120, monthlyVolume: 3600, seasonalFactor: 1.0, cogsPct: 35 },
  { nameAr: 'مبيعات الحلويات والمخبوزات', nameEn: 'Pastry & Bakery Sales', streamType: 'secondary', pricingModel: 'per_transaction', avgTicket: 2.0, dailyVolume: 80, monthlyVolume: 2400, seasonalFactor: 1.1, cogsPct: 40 },
  { nameAr: 'بيع بن محمص (تجزئة)', nameEn: 'Roasted Coffee Retail', streamType: 'secondary', pricingModel: 'per_transaction', avgTicket: 8.0, dailyVolume: 15, monthlyVolume: 450, seasonalFactor: 1.2, cogsPct: 50 },
  { nameAr: 'مرابح وآلات بيع', nameEn: 'Merchandise & Vending', streamType: 'secondary', pricingModel: 'per_transaction', avgTicket: 5.0, dailyVolume: 5, monthlyVolume: 150, seasonalFactor: 1.0, cogsPct: 60 },
];

const DEFAULT_SCENARIOS: Omit<Scenario, 'id'>[] = [
  { nameAr: 'محافظ', nameEn: 'Conservative', year1Growth: 0, year2Growth: 5, year3Growth: 10, year4Growth: 10, year5Growth: 5, isDefault: false },
  { nameAr: 'متوسط', nameEn: 'Base Case', year1Growth: 0, year2Growth: 20, year3Growth: 35, year4Growth: 25, year5Growth: 15, isDefault: true },
  { nameAr: 'متفائل', nameEn: 'Optimistic', year1Growth: 0, year2Growth: 30, year3Growth: 60, year4Growth: 40, year5Growth: 25, isDefault: false },
];

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

interface Step5RevenueProps {
  onNext: (data: RevenueFormData) => void;
  initialData?: Partial<RevenueFormData>;
  isLoading?: boolean;
}

export function Step5Revenue({ onNext, initialData, isLoading }: Step5RevenueProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RevenueFormData>({
    resolver: zodResolver(revenueSchema),
    defaultValues: {
      streams: initialData?.streams?.length ? initialData.streams : DEFAULT_STREAMS.map(s => ({ ...s, id: generateId() })),
      scenarios: initialData?.scenarios?.length ? initialData.scenarios : DEFAULT_SCENARIOS.map(s => ({ ...s, id: generateId() })),
      seatCount: initialData?.seatCount || 30,
      operatingDays: initialData?.operatingDays || 30,
    },
    mode: 'onChange',
  });

  const { fields: streamFields, append: appendStream, remove: removeStream } = useFieldArray({ control, name: 'streams' });
  const { fields: scenarioFields, append: appendScenario, remove: removeScenario } = useFieldArray({ control, name: 'scenarios' });

  const streams = watch('streams') || [];
  const scenarios = watch('scenarios') || [];
  const seatCount = watch('seatCount') || 30;
  const operatingDays = watch('operatingDays') || 30;

  // Calculate base monthly revenue
  const baseMonthlyRevenue = streams.reduce((sum, s) => sum + s.avgTicket * s.dailyVolume * operatingDays, 0);
  const baseDailyRevenue = streams.reduce((sum, s) => sum + s.avgTicket * s.dailyVolume, 0);
  const avgTicketOverall = baseDailyRevenue / streams.reduce((sum, s) => sum + s.dailyVolume, 1);
  const totalDailyCustomers = streams.reduce((sum, s) => sum + s.dailyVolume, 0);

  // Calculate scenario projections
  const scenarioProjections = scenarios.map(scenario => {
    const year1 = baseMonthlyRevenue * 12 * (1 + scenario.year1Growth / 100);
    const year2 = baseMonthlyRevenue * 12 * (1 + scenario.year2Growth / 100);
    const year3 = baseMonthlyRevenue * 12 * (1 + scenario.year3Growth / 100);
    const year4 = baseMonthlyRevenue * 12 * (1 + scenario.year4Growth / 100);
    const year5 = baseMonthlyRevenue * 12 * (1 + scenario.year5Growth / 100);
    const cagr = year1 > 0 ? (Math.pow(year5 / year1, 1/4) - 1) * 100 : 0;
    return { ...scenario, year1, year2, year3, year4, year5, cagr };
  });

  const defaultScenario = scenarioProjections.find(s => s.isDefault) || scenarioProjections[0];

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8" noValidate>
      <section aria-labelledby="revenue-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="revenue-heading" className="font-display text-h2 text-ink">نموذج الإيرادات والتوقعات</h2>
          <div className="card p-4 bg-teal-bg border-teal/20 min-w-[220px] text-center">
            <p className="text-xs text-teal-dark font-medium">إيرادات شهرية أساسية</p>
            <p className="font-display text-2xl text-teal tabular-nums">{formatCurrency(baseMonthlyRevenue)}</p>
            <p className="text-xs text-teal mt-1">{formatNumber(totalDailyCustomers)} عميل/يوم • {formatNumber(avgTicketOverall)} ر.ع متوسط الفاتورة</p>
          </div>
        </div>

        {/* Revenue Streams */}
        <div className="space-y-6">
          <h3 className="font-display text-h3 text-ink flex items-center gap-2"><BarChart3 className="h-6 w-6 text-teal" aria-hidden="true" /> مصادر الإيرادات</h3>

          <div className="overflow-x-auto">
            <table className="data-table min-w-[800px]">
              <thead>
                <tr>
                  <th>المصدر</th>
                  <th className="text-center">النوع</th>
                  <th className="text-right">متوسط الفاتورة</th>
                  <th className="text-right">عملاء/يوم</th>
                  <th className="text-right">أيام/شهر</th>
                  <th className="text-right">عامل موسمي</th>
                  <th className="text-right">COGS %</th>
                  <th className="text-right">إيراد شهري</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {streams.map((stream, index) => {
                  const monthlyRev = stream.avgTicket * stream.dailyVolume * operatingDays * stream.seasonalFactor;
                  const streamTypeLabels: Record<string, string> = { primary: 'رئيسي', secondary: 'ثانوي', seasonal: 'موسمي' };
                  return (
                    <tr key={stream.id}>
                      <td>
                        <input
                          type="text"
                          value={stream.nameAr}
                          onChange={(e) => setValue(`streams.${index}.nameAr`, e.target.value)}
                          className="input py-1.5 text-sm font-medium bg-transparent border-none focus:ring-0 focus:border-transparent"
                          disabled={isLoading}
                        />
                      </td>
                      <td className="text-center">
                        <select value={stream.streamType} onChange={(e) => setValue(`streams.${index}.streamType`, e.target.value as any)} className="input py-1.5 text-sm w-auto mx-auto" disabled={isLoading}>
                          <option value="primary">رئيسي</option>
                          <option value="secondary">ثانوي</option>
                          <option value="seasonal">موسمي</option>
                        </select>
                      </td>
                      <td className="text-right">
                        <input type="number" min="0" step="0.1" value={stream.avgTicket} onChange={(e) => setValue(`streams.${index}.avgTicket`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />
                      </td>
                      <td className="text-right">
                        <input type="number" min="0" step="1" value={stream.dailyVolume} onChange={(e) => { const v = parseInt(e.target.value) || 0; setValue(`streams.${index}.dailyVolume`, v); setValue(`streams.${index}.monthlyVolume`, v * operatingDays); }} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />
                      </td>
                      <td className="text-right">
                        <input type="number" min="1" max="31" value={operatingDays} onChange={(e) => setValue('operatingDays', parseInt(e.target.value) || 30)} className="input py-1.5 text-sm w-20 tabular-nums" disabled={isLoading} />
                      </td>
                      <td className="text-right">
                        <input type="number" min="0.1" max="3" step="0.05" value={stream.seasonalFactor} onChange={(e) => setValue(`streams.${index}.seasonalFactor`, parseFloat(e.target.value) || 1)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />
                      </td>
                      <td className="text-right">
                        <input type="number" min="0" max="100" step="1" value={stream.cogsPct} onChange={(e) => setValue(`streams.${index}.cogsPct`, parseInt(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />
                      </td>
                      <td className="text-right font-medium tabular-nums text-teal">{formatCurrency(monthlyRev)}</td>
                      <td>
                        <button type="button" onClick={() => removeStream(index)} className="btn-ghost p-1.5 text-rose hover:bg-rose/10" disabled={isLoading} aria-label="حذف المصدر"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-sand">
                  <td className="font-medium" colSpan={7}>الإجمالي الشهري الأساسي</td>
                  <td className="font-display text-h3 text-teal tabular-nums">{formatCurrency(baseMonthlyRevenue)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <button type="button" onClick={() => appendStream({ ...DEFAULT_STREAMS[0], id: generateId(), nameAr: 'مصدر جديد' })} className="btn-outline justify-center gap-2" disabled={isLoading}><Plus className="h-4 w-4" aria-hidden="true" /> إضافة مصدر إيرادات</button>
        </div>

        {/* Scenarios */}
        <div className="space-y-6">
          <h3 className="font-display text-h3 text-ink flex items-center gap-2"><TrendingUp className="h-6 w-6 text-teal" aria-hidden="true" /> سيناريوهات النمو (٥ سنوات)</h3>

          <div className="overflow-x-auto">
            <table className="data-table min-w-[700px]">
              <thead>
                <tr>
                  <th>السيناريو</th>
                  <th className="text-right">السنة ١</th>
                  <th className="text-right">السنة ٢</th>
                  <th className="text-right">السنة ٣</th>
                  <th className="text-right">السنة ٤</th>
                  <th className="text-right">السنة ٥</th>
                  <th className="text-right">CAGR</th>
                  <th className="text-right">إجمالي ٥ سنوات</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {scenarioProjections.map((scenario, index) => (
                  <tr key={scenario.id} className={scenario.isDefault ? 'bg-teal-bg/50' : ''}>
                    <td>
                      <div className="flex items-center gap-2">
                        <input type="text" value={scenario.nameAr} onChange={(e) => setValue(`scenarios.${index}.nameAr`, e.target.value)} className="input py-1.5 text-sm font-medium bg-transparent border-none focus:ring-0 focus:border-transparent w-auto" disabled={isLoading} />
                        {scenario.isDefault && <span className="text-xs px-2 py-0.5 bg-teal text-white rounded-full">افتراضي</span>}
                      </div>
                    </td>
                    <td className="text-right"><input type="number" step="1" value={scenario.year1Growth} onChange={(e) => setValue(`scenarios.${index}.year1Growth`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />%</td>
                    <td className="text-right"><input type="number" step="1" value={scenario.year2Growth} onChange={(e) => setValue(`scenarios.${index}.year2Growth`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />%</td>
                    <td className="text-right"><input type="number" step="1" value={scenario.year3Growth} onChange={(e) => setValue(`scenarios.${index}.year3Growth`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />%</td>
                    <td className="text-right"><input type="number" step="1" value={scenario.year4Growth} onChange={(e) => setValue(`scenarios.${index}.year4Growth`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />%</td>
                    <td className="text-right"><input type="number" step="1" value={scenario.year5Growth} onChange={(e) => setValue(`scenarios.${index}.year5Growth`, parseFloat(e.target.value) || 0)} className="input py-1.5 text-sm w-24 tabular-nums" disabled={isLoading} />%</td>
                    <td className="text-right font-medium tabular-nums text-teal">{formatNumber(scenario.cagr)}%</td>
                    <td className="text-right font-medium tabular-nums">{formatCurrency(scenario.year1 + scenario.year2 + scenario.year3 + scenario.year4 + scenario.year5)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <label className="cursor-pointer">
                          <input type="radio" name="defaultScenario" checked={scenario.isDefault} onChange={() => { scenarios.forEach((_, i) => setValue(`scenarios.${i}.isDefault`, i === index)); }} className="sr-only" disabled={isLoading} />
                          <span className="btn-ghost p-1.5">{scenario.isDefault ? '✓' : '○'}</span>
                        </label>
                        <button type="button" onClick={() => removeScenario(index)} className="btn-ghost p-1.5 text-rose hover:bg-rose/10" disabled={isLoading} aria-label="حذف السيناريو"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="button" onClick={() => appendScenario({ ...DEFAULT_SCENARIOS[0], id: generateId(), nameAr: 'سيناريو جديد' })} className="btn-outline justify-center gap-2" disabled={isLoading}><Plus className="h-4 w-4" aria-hidden="true" /> إضافة سيناريو</button>
        </div>

        {/* Projection Chart (Text-based) */}
        <div className="card p-6 bg-sand/50">
          <h4 className="font-medium text-body text-ink mb-4">معاينة توقعات السيناريو الافتراضي: {defaultScenario.nameAr}</h4>
          <div className="space-y-3 font-mono text-sm">
            {[
              { label: 'السنة ١', value: defaultScenario.year1 },
              { label: 'السنة ٢', value: defaultScenario.year2 },
              { label: 'السنة ٣', value: defaultScenario.year3 },
              { label: 'السنة ٤', value: defaultScenario.year4 },
              { label: 'السنة ٥', value: defaultScenario.year5 },
            ].map((year, i) => {
              const maxVal = Math.max(...scenarioProjections.flatMap(s => [s.year1, s.year2, s.year3, s.year4, s.year5]));
              const barWidth = maxVal > 0 ? (year.value / maxVal) * 100 : 0;
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-20 text-right text-ink-muted">{year.label}</span>
                  <div className="flex-1 h-8 bg-slate-200 rounded-full overflow-hidden relative">
                    <div className="h-full bg-teal rounded-full transition-all duration-500" style={{ width: `${barWidth}%` }} />
                  </div>
                  <span className="w-32 text-left tabular-nums text-ink">{formatCurrency(year.value)}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-ink-muted mt-3">معدل النمو السنوي المركب (CAGR): <strong className="text-teal">{formatNumber(defaultScenario.cagr)}%</strong></p>
        </div>

        {/* Key Assumptions */}
        <div className="card p-4 bg-copper-bg border-copper/20 flex items-start gap-3">
          <Target className="h-5 w-5 text-copper mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium text-copper-dark">افتراضات رئيسية للمراجعة</p>
            <ul className="text-sm text-copper mt-2 space-y-1 list-disc list-inside">
              <li>متوسط الفاتورة الشامل: {formatCurrency(avgTicketOverall)} ر.ع</li>
              <li>إشغال المقاعد اليومي: {formatNumber((totalDailyCustomers / seatCount) * 100)}% ({formatNumber(totalDailyCustomers)} عميل / {seatCount} مقعد)</li>
              <li>أيام التشغيل/الشهر: {operatingDays} يوم</li>
              <li>هامش مجمل تقديري: {formatNumber(100 - streams.reduce((sum, s) => sum + s.cogsPct * (s.avgTicket * s.dailyVolume), 0) / baseDailyRevenue * 100)}%</li>
            </ul>
          </div>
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