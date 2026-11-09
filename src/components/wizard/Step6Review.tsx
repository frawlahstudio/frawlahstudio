// src/components/wizard/Step6Review.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Brain, AlertTriangle, CheckCircle, TrendingUp, Calculator, FileText, Loader2 } from 'lucide-react';
import { cn, formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';

interface FinancialKPIs {
  breakevenMonth: number;
  paybackMonths: number;
  roiYear3: number;
  npv: number;
  irr: number;
  netProfitYear3: number;
  totalRevenueYear3: number;
  totalCostsYear3: number;
}

interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface Step6ReviewProps {
  projectData: {
    nameAr: string;
    activityCategory: string;
    location: { governorate: string; wilayat: string; neighborhood: string };
    capex: number;
    monthlyOpex: number;
    monthlyRevenue: number;
    scenarios: Array<{ nameAr: string; year1: number; year2: number; year3: number; year4: number; year5: number }>;
  };
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
}

function calculateKPIs(data: Step6ReviewProps['projectData']): FinancialKPIs {
  const { capex, monthlyOpex, monthlyRevenue, scenarios } = data;
  const baseScenario = scenarios.find(s => s.nameAr === 'متوسط') || scenarios[0];
  const year1Rev = baseScenario.year1;
  const year2Rev = baseScenario.year2;
  const year3Rev = baseScenario.year3;
  const annualOpex = monthlyOpex * 12;

  // Simplified calculations
  const year1Profit = year1Rev - annualOpex;
  const year2Profit = year2Rev - annualOpex * 1.05;
  const year3Profit = year3Rev - annualOpex * 1.1;

  // Break-even: when cumulative profit >= capex
  let cumulative = 0;
  let breakevenMonth = 0;
  for (let m = 1; m <= 60; m++) {
    const year = Math.ceil(m / 12);
    let monthlyProfit = 0;
    if (year === 1) monthlyProfit = year1Profit / 12;
    else if (year === 2) monthlyProfit = year2Profit / 12;
    else if (year === 3) monthlyProfit = year3Profit / 12;
    else monthlyProfit = year3Profit / 12 * 1.05;
    cumulative += monthlyProfit;
    if (cumulative >= capex && breakevenMonth === 0) breakevenMonth = m;
  }

  const paybackMonths = breakevenMonth || 60;
  const netProfitYear3 = year3Profit;
  const roiYear3 = capex > 0 ? (netProfitYear3 / capex) * 100 : 0;

  // NPV (10% discount rate)
  const discountRate = 0.1;
  let npv = -capex;
  for (let y = 1; y <= 5; y++) {
    let profit = 0;
    if (y === 1) profit = year1Profit;
    else if (y === 2) profit = year2Profit;
    else if (y === 3) profit = year3Profit;
    else profit = year3Profit * Math.pow(1.05, y - 3);
    npv += profit / Math.pow(1 + discountRate, y);
  }

  // Simplified IRR approximation
  const irr = roiYear3 > 0 ? Math.min(roiYear3 / 3, 50) : 0;

  return {
    breakevenMonth: breakevenMonth || 24,
    paybackMonths,
    roiYear3: Math.round(roiYear3 * 10) / 10,
    npv: Math.round(npv),
    irr: Math.round(irr * 10) / 10,
    netProfitYear3: Math.round(netProfitYear3),
    totalRevenueYear3: Math.round(year3Rev),
    totalCostsYear3: Math.round(annualOpex * 1.1),
  };
}

function generateMockSWOT(category: string): SWOTAnalysis {
  const base: SWOTAnalysis = {
    strengths: [
      'موقع متميز في منطقة ذات كثافة مشاة عالية',
      'منتج مميز (قهوة مختصة محمصة محلياً)',
      'فريق إدارة ذو خبرة في الضيافة',
      'تصميم داخلي جذاب ومناسب للعمل والدراسة',
    ],
    weaknesses: [
      'رأس مال عامل محدود قد يضغط على السيولة',
      'اعتماد على موسمية السياحة والطلب المحلي',
      'علامة تجارية جديدة بدون قاعدة عملاء مخلصة',
      'تكاليف ثابتة مرتفعة (إيجار، رواتب)',
    ],
    opportunities: [
      'طلب متزايد على القهوة المختصة في عُمان',
      'إمكانية التوسع لفرع ثاني خلال ٣ سنوات',
      'شراكات مع شركات محلية للبن والحلويات',
      'خدمات توصيل وطلبات أونلاين',
    ],
    threats: [
      'منافسة شديدة من سلاسل مقاهي عالمية ومحلية',
      'تقلبات أسعار البن العالمية تؤثر على الهوامش',
      'تغيرات في قوانين التعمين قد ترفع تكاليف العمالة',
      'ركود اقتصادي محتمل يقلل الإنفاق الترفيهي',
    ],
  };

  if (category === 'RESTAURANT') {
    base.strengths[1] = 'قائمة طعام متنوعة ومميزة';
    base.weaknesses[1] = 'تعقيد العمليات والمخزون الغذائي';
  } else if (category === 'SALON') {
    base.strengths[1] = 'خدمات متخصصة وكوادر مدربة';
    base.weaknesses[1] = 'اعتماد على كوادر محددة صعب الاستبدال';
  }

  return base;
}

export function Step6Review({ projectData, onGenerate, isGenerating }: Step6ReviewProps) {
  const [kpis, setKpis] = useState<FinancialKPIs | null>(null);
  const [swot, setSwot] = useState<SWOTAnalysis | null>(null);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'kpis' | 'swot' | 'ai'>('kpis');

  useEffect(() => {
    setKpis(calculateKPIs(projectData));
    setSwot(generateMockSWOT(projectData.activityCategory));
  }, [projectData]);

  useEffect(() => {
    if (kpis) {
      // Simulate AI analysis
      const insights = `بناءً على تحليل بيانات مشروع "${projectData.nameAr}":

**تقييم عام:** المشروع يُظهر جدوى مالية ${kpis.roiYear3 > 25 ? 'قوية' : kpis.roiYear3 > 15 ? 'مقبولة' : 'تحتاج مراجعة'} مع عائد متوقع ${formatPercentage(kpis.roiYear3)} في السنة الثالثة.

**نقاط القوة الرئيسية:**
${swot?.strengths.slice(0, 2).map(s => `• ${s}`).join('\n')}

**مخاطر حرجة للانتباه:**
${swot?.threats.slice(0, 2).map(t => `• ${t}`).join('\n')}

**توصيات:**
1. زيادة رأس المال العامل إلى ٤-٥ أشهر تشغيل كهامان أمان
2. التفاوض على فترة سماح للإيجار (٣-٦ أشهر) لتقليل الضغط النقدي المبكر
3. بناء برنامج ولاء للعملاء من اليوم الأول لزيادة القيمة الدائمة للعميل
4. استكشاف قنوات بيع إضافية (بن محمص، ورش عمل، توصيل) لتنويع الإيرادات

**نقطة التعادل:** متوقعة في الشهر ${kpis.breakevenMonth} (${Math.ceil(kpis.breakevenMonth / 12)} سنة) - ${kpis.breakevenMonth <= 18 ? 'ممتاز' : kpis.breakevenMonth <= 30 ? 'جيد' : 'يحتاج تسريع'}.`;
      setAiInsights(insights);
    }
  }, [kpis, swot, projectData.nameAr]);

  if (!kpis || !swot) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-teal" aria-hidden="true" /></div>;

  return (
    <div className="space-y-8">
      <section aria-labelledby="review-heading">
        <h2 id="review-heading" className="font-display text-h2 text-ink mb-6">مراجعة وتحليل ذكي قبل التوليد</h2>

        {/* KPIs Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8" role="list" aria-label="المؤشرات المالية الرئيسية">
          <article className="kpi-card" role="listitem">
            <p className="kpi-label">نقطة التعادل</p>
            <p className="kpi-value">{kpis.breakevenMonth} شهر</p>
            <p className="kpi-trend {kpis.breakevenMonth <= 18 ? 'text-emerald' : kpis.breakevenMonth <= 30 ? 'text-copper' : 'text-rose'}">
              {kpis.breakevenMonth <= 18 ? '✓ ممتاز' : kpis.breakevenMonth <= 30 ? '⚠ جيد' : '✗ بطيء'}
            </p>
          </article>
          <article className="kpi-card" role="listitem">
            <p className="kpi-label">فترة الاسترداد</p>
            <p className="kpi-value">{kpis.paybackMonths} شهر</p>
            <p className="kpi-trend {kpis.paybackMonths <= 24 ? 'text-emerald' : kpis.paybackMonths <= 36 ? 'text-copper' : 'text-rose'}">
              {kpis.paybackMonths <= 24 ? '✓ ضمن المعايير' : '⚠ راجع التدفقات'}
            </p>
          </article>
          <article className="kpi-card" role="listitem">
            <p className="kpi-label">صافي ربح (سنة ٣)</p>
            <p className="kpi-value">{formatCurrency(kpis.netProfitYear3)}</p>
            <p className="kpi-trend {kpis.netProfitYear3 > 0 ? 'text-emerald' : 'text-rose'}">
              {kpis.netProfitYear3 > 0 ? '✓ رابح' : '✗ خاسر'}
            </p>
          </article>
          <article className="kpi-card" role="listitem">
            <p className="kpi-label">العائد على الاستثمار</p>
            <p className="kpi-value">{formatPercentage(kpis.roiYear3)}</p>
            <p className="kpi-trend {kpis.roiYear3 > 25 ? 'text-emerald' : kpis.roiYear3 > 15 ? 'text-copper' : 'text-rose'}">
              {kpis.roiYear3 > 25 ? '✓ ممتاز' : kpis.roiYear3 > 15 ? '⚠ مقبول' : '✗ منخفض'}
            </p>
          </article>
        </div>

        {/* Tabs */}
        <div className="card overflow-hidden">
          <div className="border-b border-slate flex gap-1 p-1 bg-sand" role="tablist">
            {[
              { id: 'kpis', label: 'المؤشرات المالية', icon: Calculator },
              { id: 'swot', label: 'تحليل SWOT', icon: Brain },
              { id: 'ai', label: 'رؤية ذكية', icon: TrendingUp },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`${tab.id}-panel`}
                id={`${tab.id}-tab`}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-body-sm font-medium transition-all',
                  activeTab === tab.id
                    ? 'bg-paper text-ink shadow-subtle'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                <tab.icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* KPIs Panel */}
          <div role="tabpanel" id="kpis-panel" aria-labelledby="kpis-tab" className={cn('p-6', activeTab !== 'kpis' ? 'hidden' : '')}>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-body text-ink">تدفقات نقدية تقديرية (٥ سنوات)</h4>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr><th>السنة</th><th className="text-right">إيرادات</th><th className="text-right">تكاليف</th><th className="text-right">صافي</th><th className="text-right">تراكمي</th></tr>
                    </thead>
                    <tbody>
                      {projectData.scenarios.find(s => s.nameAr === 'متوسط') && (() => {
                        const s = projectData.scenarios.find(s => s.nameAr === 'متوسط')!;
                        const annualOpex = projectData.monthlyOpex * 12;
                        let cum = -projectData.capex;
                        return [
                          { year: 'السنة ١', rev: s.year1, cost: annualOpex },
                          { year: 'السنة ٢', rev: s.year2, cost: annualOpex * 1.05 },
                          { year: 'السنة ٣', rev: s.year3, cost: annualOpex * 1.1 },
                          { year: 'السنة ٤', rev: s.year4, cost: annualOpex * 1.15 },
                          { year: 'السنة ٥', rev: s.year5, cost: annualOpex * 1.2 },
                        ].map(y => {
                          const net = y.rev - y.cost;
                          cum += net;
                          return (
                            <tr key={y.year}>
                              <td>{y.year}</td>
                              <td className="text-right tabular-nums">{formatCurrency(y.rev)}</td>
                              <td className="text-right tabular-nums">{formatCurrency(y.cost)}</td>
                              <td className="text-right tabular-nums {net >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(net)}</td>
                              <td className="text-right tabular-nums font-medium {cum >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(cum)}</td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-body text-ink">مؤشرات مالية متقدمة</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-sand rounded-xl">
                    <span className="text-ink-muted">صافي القيمة الحالية (NPV @ 10%)</span>
                    <span className="font-medium tabular-nums {kpis.npv >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(kpis.npv)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-sand rounded-xl">
                    <span className="text-ink-muted">معدل العائد الداخلي (IRR)</span>
                    <span className="font-medium tabular-nums text-teal">{formatPercentage(kpis.irr)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-sand rounded-xl">
                    <span className="text-ink-muted">هامش الربح الصافي (سنة ٣)</span>
                    <span className="font-medium tabular-nums {kpis.netProfitYear3 > 0 ? 'text-emerald' : 'text-rose'}">{formatPercentage(kpis.totalRevenueYear3 > 0 ? (kpis.netProfitYear3 / kpis.totalRevenueYear3) * 100 : 0)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-sand rounded-xl">
                    <span className="text-ink-muted">نسبة تغطية التدفقات النقدية</span>
                    <span className="font-medium tabular-nums">{kpis.netProfitYear3 > 0 ? formatNumber(kpis.netProfitYear3 / (projectData.monthlyOpex * 12)) + 'x' : '—'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SWOT Panel */}
          <div role="tabpanel" id="swot-panel" aria-labelledby="swot-tab" className={cn('p-6', activeTab !== 'swot' ? 'hidden' : '')}>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-emerald font-medium text-body"><CheckCircle className="h-5 w-5" aria-hidden="true" /> نقاط القوة</h4>
                <ul className="space-y-2">
                  {swot.strengths.map((s, i) => (
                    <li key={i} className="card p-3 border-emerald/20 bg-emerald-bg/50 flex items-start gap-3"><CheckCircle className="h-5 w-5 text-emerald shrink-0 mt-0.5" aria-hidden="true" /><span className="text-body-sm text-ink">{s}</span></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-rose font-medium text-body"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> نقاط الضعف</h4>
                <ul className="space-y-2">
                  {swot.weaknesses.map((w, i) => (
                    <li key={i} className="card p-3 border-rose/20 bg-rose-bg/50 flex items-start gap-3"><AlertTriangle className="h-5 w-5 text-rose shrink-0 mt-0.5" aria-hidden="true" /><span className="text-body-sm text-ink">{w}</span></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-teal font-medium text-body"><TrendingUp className="h-5 w-5" aria-hidden="true" /> الفرص</h4>
                <ul className="space-y-2">
                  {swot.opportunities.map((o, i) => (
                    <li key={i} className="card p-3 border-teal/20 bg-teal-bg/50 flex items-start gap-3"><TrendingUp className="h-5 w-5 text-teal shrink-0 mt-0.5" aria-hidden="true" /><span className="text-body-sm text-ink">{o}</span></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-copper font-medium text-body"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> التهديدات</h4>
                <ul className="space-y-2">
                  {swot.threats.map((t, i) => (
                    <li key={i} className="card p-3 border-copper/20 bg-copper-bg/50 flex items-start gap-3"><AlertTriangle className="h-5 w-5 text-copper shrink-0 mt-0.5" aria-hidden="true" /><span className="text-body-sm text-ink">{t}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* AI Insights Panel */}
          <div role="tabpanel" id="ai-panel" aria-labelledby="ai-tab" className={cn('p-6', activeTab !== 'ai' ? 'hidden' : '')}>
            <div className="prose prose-sm max-w-none text-ink-muted whitespace-pre-wrap font-body">{aiInsights}</div>
            <div className="mt-6 p-4 bg-sand rounded-xl border border-slate flex items-center gap-3">
              <Brain className="h-6 w-6 text-teal" aria-hidden="true" />
              <div>
                <p className="font-medium text-body text-ink">تحليل由 الذكاء الاصطناعي</p>
                <p className="text-sm text-ink-muted">هذا التحليل تم توليده تلقائياً بناءً على بيانات مشروعك. يُنصح بمراجعته مع مستشار مالي قبل اتخاذ قرارات استثمارية.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Generate Button */}
      <div className="flex justify-end pt-4 border-t border-slate">
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="btn-copper text-lg px-10 py-4"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              جاري توليد التقرير الشامل...
            </>
          ) : (
            <>
              <FileText className="h-5 w-5" aria-hidden="true" />
              توليد التقرير النهائي (PDF + Excel)
            </>
          )}
        </button>
      </div>
    </div>
  );
}