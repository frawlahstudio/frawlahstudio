// src/components/wizard/Step7Report.tsx
'use client';

import React, { useState } from 'react';
import { FileText, Download, Share2, Edit, CheckCircle } from 'lucide-react';
import { cn, formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';

interface ReportData {
  project: {
    nameAr: string;
    nameEn?: string;
    activityCategory: string;
    location: { governorate: string; wilayat: string; neighborhood: string };
    descriptionAr: string;
    uspAr: string;
  };
  executiveSummary: {
    capex: number;
    monthlyOpex: number;
    monthlyRevenue: number;
    breakevenMonth: number;
    paybackMonths: number;
    roiYear3: number;
    netProfitYear3: number;
  };
  marketAnalysis: {
    swot: {
      strengths: string[];
      weaknesses: string[];
      opportunities: string[];
      threats: string[];
    };
    competitors: Array<{ name: string; distance: string; type: string }>;
    targetMarket: string;
  };
  technicalStudy: {
    equipment: Array<{ name: string; cost: number }>;
    staff: Array<{ role: string; count: number; cost: number }>;
    suppliers: Array<{ name: string; items: string }>;
  };
  financials: {
    capexBreakdown: Array<{ category: string; items: Array<{ name: string; cost: number }>; total: number }>;
    opexBreakdown: Array<{ category: string; monthly: number; annual: number }>;
    projections: Array<{ year: string; revenue: number; opex: number; netProfit: number; cumulative: number }>;
    kpis: { npv: number; irr: number; profitMargin: number; cashFlowCoverage: number };
  };
  generatedAt: string;
}

interface Step7ReportProps {
  reportData: ReportData;
  onDownloadPDF: () => Promise<void>;
  onDownloadExcel: () => Promise<void>;
  onShare: () => void;
  onEdit: () => void;
  isDownloading?: boolean;
}

export function Step7Report({ reportData, onDownloadPDF, onDownloadExcel, onShare, onEdit, isDownloading }: Step7ReportProps) {
  const [activeSection, setActiveSection] = useState<'executive' | 'market' | 'technical' | 'financials'>('executive');

  const { project, executiveSummary, marketAnalysis, technicalStudy, financials } = reportData;

  const sections = [
    { id: 'executive', label: 'الملخص التنفيذي', icon: FileText },
    { id: 'market', label: 'الدراسة السوقية', icon: FileText },
    { id: 'technical', label: 'الدراسة الفنية', icon: FileText },
    { id: 'financials', label: 'الدراسة المالية', FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <header className="card p-6 border-2 border-teal bg-teal-bg/30 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-teal flex items-center justify-center">
              <FileText className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-h2 text-ink">{project.nameAr}</h1>
              <p className="text-body-sm text-ink-muted">{project.activityCategory} • {project.location.wilayat}، {project.location.governorate}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 bg-teal text-white rounded-full text-xs font-medium">جاهز للتصدير</span>
            <button onClick={onDownloadPDF} disabled={isDownloading} className="btn-primary" aria-label="تنزيل PDF"><Download className="h-4 w-4" aria-hidden="true" /> PDF</button>
            <button onClick={onDownloadExcel} disabled={isDownloading} className="btn-outline" aria-label="تنزيل Excel"><Download className="h-4 w-4" aria-hidden="true" /> Excel</button>
            <button onClick={onShare} className="btn-ghost" aria-label="مشاركة"><Share2 className="h-4 w-4" aria-hidden="true" /></button>
            <button onClick={onEdit} className="btn-ghost" aria-label="تعديل الدراسة"><Edit className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
      </header>

      {/* Section Navigation */}
      <nav className="card overflow-hidden no-print" aria-label="أقسام التقرير">
        <div className="flex overflow-x-auto" role="tablist">
          {sections.map((section, i) => (
            <button
              key={section.id}
              role="tab"
              aria-selected={activeSection === section.id}
              aria-controls={`${section.id}-panel`}
              id={`${section.id}-tab`}
              onClick={() => setActiveSection(section.id as any)}
              className={cn(
                'flex-shrink-0 flex items-center gap-2 px-5 py-3 text-body-sm font-medium transition-colors border-b-2',
                activeSection === section.id
                  ? 'border-teal text-teal bg-teal-bg/50'
                  : 'border-transparent text-ink-muted hover:text-ink hover:bg-sand/50'
              )}
            >
              <section.icon className="h-4 w-4" aria-hidden="true" />
              {section.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Report Content - Print Layout */}
      <article className="print-layout" role="main">
        {/* Executive Summary */}
        <section id="executive-panel" role="tabpanel" aria-labelledby="executive-tab" className={cn('print-section', activeSection !== 'executive' && 'hidden')}>
          <header className="print-section-header">
            <h2 className="font-display text-h2 text-ink">الملخص التنفيذي</h2>
            <p className="text-body text-ink-muted mt-2">نظرة شاملة على مشروع {project.nameAr} وجدواه الاستثمارية</p>
          </header>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8" role="list" aria-label="مؤشرات ملخص تنفيذي">
            {[
              { label: 'إجمالي الاستثمار (CapEx)', value: formatCurrency(executiveSummary.capex), icon: '💰' },
              { label: 'التكاليف التشغيلية/شهر', value: formatCurrency(executiveSummary.monthlyOpex), icon: '📊' },
              { label: 'الإيرادات المتوقعة/شهر', value: formatCurrency(executiveSummary.monthlyRevenue), icon: '📈' },
              { label: 'نقطة التعادل', value: `${executiveSummary.breakevenMonth} شهر`, icon: '🎯' },
            ].map((kpi, i) => (
              <article key={i} className="kpi-card" role="listitem">
                <p className="kpi-label">{kpi.label}</p>
                <p className="kpi-value tabular-nums">{kpi.value}</p>
              </article>
            ))}
          </div>

          <div className="prose prose-lg max-w-none text-ink space-y-4">
            <h3 className="font-display text-h3 text-ink">وصف المشروع</h3>
            <p>{project.descriptionAr}</p>

            <h3 className="font-display text-h3 text-ink">القيمة المضافة الفريدة</h3>
            <p className="font-medium text-copper">{project.uspAr}</p>

            <h3 className="font-display text-h3 text-ink">النتائج المالية الرئيسية</h3>
            <ul className="space-y-2 list-disc list-inside">
              <li><strong>فترة استرداد رأس المال:</strong> {executiveSummary.paybackMonths} شهر ({formatNumber(executiveSummary.paybackMonths / 12, 'ar-OM')} سنوات)</li>
              <li><strong>العائد على الاستثمار (السنة ٣):</strong> {formatPercentage(executiveSummary.roiYear3)}</li>
              <li><strong>صافي الربح المتوقع (السنة ٣):</strong> {formatCurrency(executiveSummary.netProfitYear3)}</li>
              <li><strong>هامش الربح الصافي:</strong> {formatPercentage(executiveSummary.monthlyRevenue > 0 ? (executiveSummary.netProfitYear3 / 12) / executiveSummary.monthlyRevenue * 100 : 0)}</li>
            </ul>

            <h3 className="font-display text-h3 text-ink">الخلاصة والتوصية</h3>
            <div className="card p-4 bg-emerald-bg border-emerald/20">
              <p className="text-ink">بناءً على التحليل المالي والدراسة السوقية، يُظهر مشروع <strong>{project.nameAr}</strong> جدوى استثمارية {executiveSummary.roiYear3 > 25 ? 'قوية' : executiveSummary.roiYear3 > 15 ? 'مقبولة' : 'تحتاج إلى مراجعة'} مع نقطة تعادل في الشهر {executiveSummary.breakevenMonth}. يُنصح بالتركيز على {executiveSummary.breakevenMonth > 24 ? 'تسريع الوصول لنقطة التعادل عبر' : 'الحفاظ على الزخم وتحسين'} استراتيجية التسعير والتسويق وإدارة التكاليف.</p>
            </div>
          </div>
        </section>

        {/* Market Analysis */}
        <section id="market-panel" role="tabpanel" aria-labelledby="market-tab" className={cn('print-section', activeSection !== 'market' && 'hidden')}>
          <header className="print-section-header">
            <h2 className="font-display text-h2 text-ink">الدراسة السوقية والتسويقية</h2>
          </header>

          <div className="prose prose-lg max-w-none text-ink space-y-6">
            <h3 className="font-display text-h3 text-ink">تحليل SWOT</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="card p-4 border-emerald/20 bg-emerald-bg/50">
                <h4 className="flex items-center gap-2 text-emerald font-medium mb-3"><CheckCircle className="h-5 w-5" aria-hidden="true" /> نقاط القوة</h4>
                <ul className="space-y-2 list-disc list-inside text-body-sm">{marketAnalysis.swot.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
              <div className="card p-4 border-rose/20 bg-rose-bg/50">
                <h4 className="flex items-center gap-2 text-rose font-medium mb-3"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> نقاط الضعف</h4>
                <ul className="space-y-2 list-disc list-inside text-body-sm">{marketAnalysis.swot.weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
              </div>
              <div className="card p-4 border-teal/20 bg-teal-bg/50">
                <h4 className="flex items-center gap-2 text-teal font-medium mb-3"><TrendingUp className="h-5 w-5" aria-hidden="true" /> الفرص</h4>
                <ul className="space-y-2 list-disc list-inside text-body-sm">{marketAnalysis.swot.opportunities.map((o, i) => <li key={i}>{o}</li>)}</ul>
              </div>
              <div className="card p-4 border-copper/20 bg-copper-bg/50">
                <h4 className="flex items-center gap-2 text-copper font-medium mb-3"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> التهديدات</h4>
                <ul className="space-y-2 list-disc list-inside text-body-sm">{marketAnalysis.swot.threats.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            </div>

            <h3 className="font-display text-h3 text-ink">المنافسون المباشرون</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>المنافس</th><th>المسافة</th><th>النوع</th><th>ملاحظات</th></tr>
                </thead>
                <tbody>
                  {marketAnalysis.competitors.map((c, i) => (
                    <tr key={i}>
                      <td className="font-medium">{c.name}</td>
                      <td>{c.distance}</td>
                      <td>{c.type}</td>
                      <td className="text-ink-muted">منافس مباشر في نفس الحي</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="font-display text-h3 text-ink">السوق المستهدف</h3>
            <p>{marketAnalysis.targetMarket}</p>

            <h3 className="font-display text-h3 text-ink">خطة التسويق والافتتاح</h3>
            <ol className="space-y-3 list-decimal list-inside text-body">
              <li><strong>ما قبل الافتتاح (٤-٦ أسابيع):</strong> بناء الترقب عبر وسائل التواصل، دعوات للمؤثرين المحليين، عروض حجز مسبق.</li>
              <li><strong>أسبوع الافتتاح:</strong> عروض خاصة، شراكات مع جهات محلية، تغطية إعلامية.</li>
              <li><strong>الشهر الأول:</strong> برنامج ولاء، ورش عمل قهوة، فعاليات مجتمعية.</li>
              <li><strong>الشهور ٢-٦:</strong> تحسين القائمة بناءً على الملاحظات، توسع في التوصيل، شراكات B2B.</li>
              <li><strong>السنة الأولى:</strong> تقييم أداء الفروع، دراسة جدوى فرع ثاني، علامة تجارية للبن المحمص.</li>
            </ol>
          </div>
        </section>

        {/* Technical Study */}
        <section id="technical-panel" role="tabpanel" aria-labelledby="technical-tab" className={cn('print-section', activeSection !== 'technical' && 'hidden')}>
          <header className="print-section-header">
            <h2 className="font-display text-h2 text-ink">الدراسة الفنية والتشغيلية</h2>
          </header>

          <div className="prose prose-lg max-w-none text-ink space-y-6">
            <h3 className="font-display text-h3 text-ink">المعدات والآلات الرئيسية</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>المعدة</th><th className="text-right">الكمية</th><th className="text-right">التكلفة (ر.ع)</th><th>ملاحظات</th></tr>
                </thead>
                <tbody>
                  {technicalStudy.equipment.map((e, i) => (
                    <tr key={i}>
                      <td>{e.name}</td>
                      <td className="text-right tabular-nums">1</td>
                      <td className="text-right tabular-nums">{formatCurrency(e.cost)}</td>
                      <td className="text-ink-muted">مُدرج في CapEx</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="font-medium">إجمالي المعدات</td>
                    <td></td>
                    <td className="text-right tabular-nums font-medium">{formatCurrency(technicalStudy.equipment.reduce((s, e) => s + e.cost, 0))}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <h3 className="font-display text-h3 text-ink">الهيكل التنظيمي والعمالة</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>الوظيفة</th><th className="text-center">العدد</th><th className="text-right">الراتب الأساسي</th><th className="text-right">التكلفة الشهرية الإجمالية</th></tr>
                </thead>
                <tbody>
                  {technicalStudy.staff.map((s, i) => (
                    <tr key={i}>
                      <td>{s.role}</td>
                      <td className="text-center tabular-nums">{s.count}</td>
                      <td className="text-right tabular-nums">{formatCurrency(s.cost / s.count)}</td>
                      <td className="text-right tabular-nums">{formatCurrency(s.cost)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="font-medium">الإجمالي</td>
                    <td className="text-center tabular-nums font-medium">{technicalStudy.staff.reduce((sum, s) => sum + s.count, 0)}</td>
                    <td></td>
                    <td className="text-right tabular-nums font-medium">{formatCurrency(technicalStudy.staff.reduce((s, e) => s + e.cost, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <h3 className="font-display text-h3 text-ink">الموردون المحتملون</h3>
            <ul className="space-y-2 list-disc list-inside">
              {technicalStudy.suppliers.map((sup, i) => (
                <li key={i} className="card p-3"><strong>{sup.name}</strong> — {sup.items}</li>
              ))}
            </ul>

            <h3 className="font-display text-h3 text-ink">متطلبات الموقع</h3>
            <ul className="space-y-2 list-disc list-inside text-body">
              <li>مساحة لا تقل عن ٨٠ م² مع واجهة لا تقل عن ٦ أمتار</li>
              <li>توفر كهرباء ثلاثية الطور (٣٨٠ فولت) للمعدات الثقيلة</li>
              <li>صرف صحي مناسب للمطابخ التجارية</li>
              <li>تهوية مركزية ونظام سحب دهون معتمد من البلدية</li>
              <li>مواقف سيارات قريبة أو خدمة فاليه</li>
              <li>إمكانية تركيب لافتة خارجية مرئية</li>
            </ul>
          </div>
        </section>

        {/* Financials */}
        <section id="financials-panel" role="tabpanel" aria-labelledby="financials-tab" className={cn('print-section', activeSection !== 'financials' && 'hidden')}>
          <header className="print-section-header">
            <h2 className="font-display text-h2 text-ink">الدراسة المالية المتكاملة</h2>
          </header>

          <div className="prose prose-lg max-w-none text-ink space-y-8">
            {/* CapEx Breakdown */}
            <h3 className="font-display text-h3 text-ink">التكاليف الرأسمالية (CapEx) - تفصيل</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>الفئة</th><th>البند</th><th className="text-right">التكلفة (ر.ع)</th></tr>
                </thead>
                <tbody>
                  {financials.capexBreakdown.map((cat, ci) => (
                    <React.Fragment key={ci}>
                      {cat.items.map((item, ii) => (
                        <tr key={`${ci}-${ii}`}>
                          <td>{ii === 0 ? cat.category : ''}</td>
                          <td>{item.name}</td>
                          <td className="text-right tabular-nums">{formatCurrency(item.cost)}</td>
                        </tr>
                      ))}
                      <tr className="bg-sand/50">
                        <td colSpan={2} className="font-medium">إجمالي {cat.category}</td>
                        <td className="text-right tabular-nums font-medium">{formatCurrency(cat.total)}</td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} className="font-display text-h3">إجمالي CapEx</td>
                    <td className="text-right font-display text-h3 tabular-nums">{formatCurrency(financials.capexBreakdown.reduce((s, c) => s + c.total, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* OpEx Breakdown */}
            <h3 className="font-display text-h3 text-ink">التكاليف التشغيلية (OpEx) - تفصيل سنوي</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>الفئة</th><th className="text-right">شهري (ر.ع)</th><th className="text-right">سنوي (ر.ع)</th><th className="text-right">% من الإجمالي</th></tr>
                </thead>
                <tbody>
                  {financials.opexBreakdown.map((o, i) => (
                    <tr key={i}>
                      <td>{o.category}</td>
                      <td className="text-right tabular-nums">{formatCurrency(o.monthly)}</td>
                      <td className="text-right tabular-nums">{formatCurrency(o.annual)}</td>
                      <td className="text-right text-ink-muted">{financials.opexBreakdown.reduce((s, x) => s + x.annual, 0) > 0 ? formatPercentage((o.annual / financials.opexBreakdown.reduce((s, x) => s + x.annual, 0)) * 100) : '0%'}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="font-medium">الإجمالي</td>
                    <td className="text-right tabular-nums font-medium">{formatCurrency(financials.opexBreakdown.reduce((s, o) => s + o.monthly, 0))}</td>
                    <td className="text-right tabular-nums font-medium">{formatCurrency(financials.opexBreakdown.reduce((s, o) => s + o.annual, 0))}</td>
                    <td className="text-right font-medium">100%</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Projections */}
            <h3 className="font-display text-h3 text-ink">التوقعات المالية (٥ سنوات) - سيناريو متوسط</h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>السنة</th>
                    <th className="text-right">الإيرادات</th>
                    <th className="text-right">التكاليف التشغيلية</th>
                    <th className="text-right">الإهلاك (سنوي)</th>
                    <th className="text-right">صافي الربح</th>
                    <th className="text-right">هامش الربح</th>
                    <th className="text-right">النقد التراكمي</th>
                  </tr>
                </thead>
                <tbody>
                  {financials.projections.map((p, i) => (
                    <tr key={i} className={p.netProfit >= 0 ? '' : 'bg-rose/5'}>
                      <td className="font-medium">{p.year}</td>
                      <td className="text-right tabular-nums">{formatCurrency(p.revenue)}</td>
                      <td className="text-right tabular-nums">{formatCurrency(p.opex)}</td>
                      <td className="text-right tabular-nums text-ink-muted">{formatCurrency(Math.round(p.revenue * 0.05))}</td>
                      <td className="text-right tabular-nums font-medium {p.netProfit >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(p.netProfit)}</td>
                      <td className="text-right tabular-nums {p.netProfit >= 0 ? 'text-emerald' : 'text-rose'}">{p.revenue > 0 ? formatPercentage((p.netProfit / p.revenue) * 100) : '—'}</td>
                      <td className="text-right tabular-nums font-medium {p.cumulative >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(p.cumulative)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* KPIs */}
            <h3 className="font-display text-h3 text-ink">المؤشرات المالية الرئيسية</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="kpi-card"><p className="kpi-label">NPV (١٠٪)</p><p className="kpi-value tabular-nums {financials.kpis.npv >= 0 ? 'text-emerald' : 'text-rose'}">{formatCurrency(financials.kpis.npv)}</p></div>
              <div className="kpi-card"><p className="kpi-label">IRR</p><p className="kpi-value tabular-nums text-teal">{formatPercentage(financials.kpis.irr)}</p></div>
              <div className="kpi-card"><p className="kpi-label">هامش الربح الصافي</p><p className="kpi-value tabular-nums">{formatPercentage(financials.kpis.profitMargin)}</p></div>
              <div className="kpi-card"><p className="kpi-label">تغطية التدفقات النقدية</p><p className="kpi-value tabular-nums">{formatNumber(financials.kpis.cashFlowCoverage)}x</p></div>
            </div>
          </div>
        </section>
      </article>

      {/* Footer Actions */}
      <footer className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate no-print">
        <div className="flex items-center gap-4 text-body-sm text-ink-muted">
          <span>تم التوليد في: {new Date(reportData.generatedAt).toLocaleDateString('ar-OM', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span>•</span>
          <span>مَسَاق - دراسة جدوى ذكية</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onDownloadPDF} disabled={isDownloading} className="btn-primary"><Download className="h-4 w-4" aria-hidden="true" /> تنزيل PDF</button>
          <button onClick={onDownloadExcel} disabled={isDownloading} className="btn-outline"><Download className="h-4 w-4" aria-hidden="true" /> تنزيل Excel</button>
          <button onClick={onEdit} className="btn-ghost"><Edit className="h-4 w-4" aria-hidden="true" /> تعديل</button>
        </div>
      </footer>
    </div>
  );
}