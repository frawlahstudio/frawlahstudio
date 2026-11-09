// src/lib/export-excel.ts
import * as XLSX from 'xlsx';
import type { ReportData } from '@/components/wizard/Step7Report';

export function generateFeasibilityExcel(reportData: ReportData): Blob {
  const wb = XLSX.utils.book_new();

  // Styles
  const headerStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' }, size: 11 },
    fill: { fgColor: { rgb: '0D9488' } }, // Teal
    alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    border: { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } },
  };

  const subHeaderStyle = {
    font: { bold: true, size: 11 },
    fill: { fgColor: { rgb: 'F5F0E8' } }, // Sand
    alignment: { horizontal: 'right', vertical: 'center', wrapText: true },
    border: { bottom: { style: 'thin' } },
  };

  const dataStyle = {
    font: { size: 10 },
    alignment: { horizontal: 'right', vertical: 'center', wrapText: true },
    border: { bottom: { style: 'thin', color: { rgb: 'E2E8F0' } } },
  };

  const labelStyle = {
    font: { size: 10 },
    alignment: { horizontal: 'right', vertical: 'center', wrapText: true },
    border: { bottom: { style: 'thin', color: { rgb: 'E2E8F0' } } },
  };

  const totalStyle = {
    font: { bold: true, size: 10 },
    fill: { fgColor: { rgb: 'F0FDFA' } }, // Teal bg
    alignment: { horizontal: 'right', vertical: 'center' },
    border: { top: { style: 'medium' }, bottom: { style: 'medium' } },
  };

  const currencyFormat = '#,##0.00 "ر.ع"';
  const pctFormat = '0.0%';

  // Helper to create worksheet with styling
  const createSheet = (name: string, data: any[][], merges: { s: { r: number; c: number }; e: { r: number; c: number } }[] = []) => {
    const ws = XLSX.utils.aoa_to_sheet(data, { origin: 'A1' });
    ws['!cols'] = [{ wch: 35 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];

    // Apply styles
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let R = range.s.r; R <= range.e.r; R++) {
      for (let C = range.s.c; C <= range.e.c; C++) {
        const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellRef]) continue;

        const isHeader = R === 0;
        const isTotal = data[R] && (data[R][0]?.toString().includes('إجمالي') || data[R][0]?.toString().includes('الإجمالي'));
        const isLabel = C === 0;

        if (isHeader) {
          ws[cellRef].s = headerStyle;
        } else if (isTotal) {
          ws[cellRef].s = totalStyle;
        } else if (isLabel) {
          ws[cellRef].s = labelStyle;
        } else {
          ws[cellRef].s = dataStyle;
        }

        // Number formatting for currency columns
        if (C > 0 && !isHeader && !isLabel && typeof ws[cellRef].v === 'number') {
          ws[cellRef].z = currencyFormat;
        }
      }
    }

    if (merges.length > 0) {
      ws['!merges'] = merges;
    }

    XLSX.utils.book_append_sheet(wb, ws, name);
    return ws;
  };

  const { project, executiveSummary, marketAnalysis, technicalStudy, financials } = reportData;

  // ============ SHEET 1: Executive Summary ============
  const execData = [
    ['دراسة جدوى: ' + project.nameAr, '', '', '', '', '', ''],
    ['نوع النشاط', project.activityCategory, '', '', '', '', ''],
    ['الموقع', `${project.location.wilayat}، ${project.location.governorate}`, '', '', '', '', ''],
    ['تاريخ التوليد', new Date(reportData.generatedAt).toLocaleDateString('ar-OM'), '', '', '', '', ''],
    ['', '', '', '', '', '', ''],
    ['المؤشر', 'القيمة', '', '', '', '', ''],
    ['إجمالي الاستثمار الرأسمالي (CapEx)', executiveSummary.capex],
    ['التكاليف التشغيلية الشهرية (OpEx)', executiveSummary.monthlyOpex],
    ['الإيرادات الشهرية المتوقعة', executiveSummary.monthlyRevenue],
    ['نقطة التعادل', `${executiveSummary.breakevenMonth} شهر`],
    ['فترة استرداد رأس المال', `${executiveSummary.paybackMonths} شهر`],
    ['العائد على الاستثمار (السنة ٣)', executiveSummary.roiYear3 / 100],
    ['صافي الربح المتوقع (السنة ٣)', executiveSummary.netProfitYear3],
    ['', '', '', '', '', '', ''],
    ['وصف المشروع', project.descriptionAr, '', '', '', '', ''],
    ['القيمة المضافة (USP)', project.uspAr, '', '', '', '', ''],
  ];
  createSheet('الملخص التنفيذي', execData, [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }]);

  // ============ SHEET 2: Market Analysis ============
  const marketData = [
    ['تحليل SWOT', '', '', '', '', '', ''],
    ['النوع', 'البند', '', '', '', '', ''],
    ...marketAnalysis.swot.strengths.map(s => ['نقاط القوة', s]),
    ...marketAnalysis.swot.weaknesses.map(w => ['نقاط الضعف', w]),
    ...marketAnalysis.swot.opportunities.map(o => ['الفرص', o]),
    ...marketAnalysis.swot.threats.map(t => ['التهديدات', t]),
    ['', '', '', '', '', '', ''],
    ['المنافسون المباشرون', '', '', '', '', '', ''],
    ['المنافس', 'المسافة', 'النوع', 'ملاحظات', '', '', ''],
    ...marketAnalysis.competitors.map(c => [c.name, c.distance, c.type, 'منافس مباشر في نفس الحي']),
    ['', '', '', '', '', '', ''],
    ['السوق المستهدف', marketAnalysis.targetMarket, '', '', '', '', ''],
  ];
  createSheet('الدراسة السوقية', marketData);

  // ============ SHEET 3: Technical Study ============
  const techData = [
    ['المعدات والآلات', '', '', '', '', '', ''],
    ['المعدة', 'الكمية', 'التكلفة (ر.ع)', 'ملاحظات', '', '', ''],
    ...technicalStudy.equipment.map(e => [e.name, 1, e.cost, 'مُدرج في CapEx']),
    ['إجمالي المعدات', '', technicalStudy.equipment.reduce((s, e) => s + e.cost, 0), ''],
    ['', '', '', '', '', '', ''],
    ['الهيكل التنظيمي والعمالة', '', '', '', '', '', ''],
    ['الوظيفة', 'العدد', 'الراتب الأساسي', 'التكلفة الشهرية الإجمالية', '', '', ''],
    ...technicalStudy.staff.map(s => [s.role, s.count, s.cost / s.count, s.cost]),
    ['الإجمالي', technicalStudy.staff.reduce((sum, s) => sum + s.count, 0), '', technicalStudy.staff.reduce((s, e) => s + e.cost, 0)],
    ['', '', '', '', '', '', ''],
    ['الموردون المحتملون', '', '', '', '', '', ''],
    ['المورد', 'المنتجات/الخدمات', '', '', '', '', ''],
    ...technicalStudy.suppliers.map(s => [s.name, s.items]),
    ['', '', '', '', '', '', ''],
    ['متطلبات الموقع', '', '', '', '', '', ''],
    ['المتطلب', '', '', '', '', '', ''],
    ['مساحة لا تقل عن ٨٠ م² مع واجهة ٦ أمتار', '', '', '', '', '', ''],
    ['كهرباء ثلاثية الطور (٣٨٠ فولت)', '', '', '', '', '', ''],
    ['صرف صحي مناسب للمطابخ التجارية', '', '', '', '', '', ''],
    ['تهوية مركزية ونظام سحب دهون معتمد', '', '', '', '', '', ''],
    ['مواقف سيارات أو خدمة فاليه', '', '', '', '', '', ''],
    ['إمكانية تركيب لافتة خارجية', '', '', '', '', '', ''],
  ];
  createSheet('الدراسة الفنية', techData);

  // ============ SHEET 4: Financials - CapEx ============
  const capexRows: any[] = [
    ['التكاليف الرأسمالية (CapEx) - تفصيل', '', '', '', '', '', ''],
    ['الفئة', 'البند', 'الكمية', 'الوحدة', 'سعر الوحدة', 'الإجمالي', 'المصدر'],
  ];

  let capexMerges: any[] = [];
  let rowIdx = 2; // 0-indexed after header rows

  financials.capexBreakdown.forEach(cat => {
    const startRow = rowIdx;
    cat.items.forEach((item, i) => {
      capexRows.push([i === 0 ? cat.category : '', item.name, item.quantity || 1, item.unit || 'قطعة', item.unitPrice || 0, item.cost, item.source || '']);
      rowIdx++;
    });
    // Add subtotal row
    capexRows.push(['', `إجمالي ${cat.category}`, '', '', '', cat.total, '']);
    rowIdx++;
  });

  // Grand total
  const totalCapEx = financials.capexBreakdown.reduce((s, c) => s + c.total, 0);
  capexRows.push(['', 'إجمالي CapEx', '', '', '', totalCapEx, '']);

  const capexWs = createSheet('التكاليف الرأسمالية', capexRows);

  // ============ SHEET 5: Financials - OpEx ============
  const opexData = [
    ['التكاليف التشغيلية (OpEx) - تفصيل سنوي', '', '', '', '', '', ''],
    ['الفئة', 'شهري (ر.ع)', 'سنوي (ر.ع)', '% من الإجمالي', '', '', ''],
    ...financials.opexBreakdown.map(o => [
      o.category,
      o.monthly,
      o.annual,
      financials.opexBreakdown.reduce((s, x) => s + x.annual, 0) > 0 ? (o.annual / financials.opexBreakdown.reduce((s, x) => s + x.annual, 0)) : 0,
    ]),
    ['الإجمالي', financials.opexBreakdown.reduce((s, o) => s + o.monthly, 0), financials.opexBreakdown.reduce((s, o) => s + o.annual, 0), 1],
  ];
  createSheet('التكاليف التشغيلية', opexData);

  // ============ SHEET 6: Financials - Projections ============
  const projData = [
    ['التوقعات المالية (٥ سنوات) - سيناريو متوسط', '', '', '', '', '', ''],
    ['السنة', 'الإيرادات', 'التكاليف التشغيلية', 'الإهلاك (٥٪)', 'صافي الربح', 'هامش الربح', 'النقد التراكمي'],
    ...financials.projections.map(p => [
      p.year,
      p.revenue,
      p.opex,
      Math.round(p.revenue * 0.05),
      p.netProfit,
      p.revenue > 0 ? p.netProfit / p.revenue : 0,
      p.cumulative,
    ]),
  ];
  createSheet('التوقعات المالية', projData);

  // ============ SHEET 7: KPIs ============
  const kpiData = [
    ['المؤشرات المالية الرئيسية', '', '', '', '', '', ''],
    ['المؤشر', 'القيمة', 'التقييم', '', '', '', ''],
    ['NPV (١٠٪)', financials.kpis.npv, financials.kpis.npv >= 0 ? 'إيجابي ✓' : 'سلبي ✗'],
    ['IRR', financials.kpis.irr / 100, financials.kpis.irr > 20 ? 'ممتاز' : financials.kpis.irr > 12 ? 'جيد' : 'منخفض'],
    ['هامش الربح الصافي (سنة ٣)', financials.kpis.profitMargin / 100, financials.kpis.profitMargin > 15 ? 'قوي' : financials.kpis.profitMargin > 8 ? 'مقبول' : 'ضعيف'],
    ['تغطية التدفقات النقدية', financials.kpis.cashFlowCoverage, financials.kpis.cashFlowCoverage > 1.2 ? 'مريح' : financials.kpis.cashFlowCoverage > 1 ? 'مقبول' : 'ضيق'],
    ['فترة الاسترداد', `${executiveSummary.paybackMonths} شهر`, executiveSummary.paybackMonths <= 24 ? 'سريع' : executiveSummary.paybackMonths <= 36 ? 'مقبول' : 'بطيء'],
    ['نقطة التعادل', `${executiveSummary.breakevenMonth} شهر`, executiveSummary.breakevenMonth <= 18 ? 'ممتاز' : executiveSummary.breakevenMonth <= 30 ? 'جيد' : 'يحتاج تسريع'],
  ];
  createSheet('المؤشرات المالية', kpiData);

  // ============ SHEET 8: Assumptions ============
  const assumptionsData = [
    ['الافتراضات الرئيسية', '', '', '', '', '', ''],
    ['المعلمة', 'القيمة', 'ملاحظات', '', '', '', ''],
    ['متوسط الفاتورة', executiveSummary.monthlyRevenue / (financials.projections[0]?.revenue / 12 / 30 || 1), 'محسوب من الإيرادات والحجم'],
    ['العملاء اليوميون', financials.projections[0]?.revenue / 12 / 30 / (executiveSummary.monthlyRevenue / (financials.projections[0]?.revenue / 12 / 30 || 1)), 'مقدر'],
    ['أيام التشغيل/الشهر', 30, 'ثابت'],
    ['نسبة COGS', '٣٥٪', 'بن، حليب، حلويات، تغليف'],
    ['نسبة التسويق', '٥٪ من الإيرادات', 'قابلة للتعديل'],
    ['نمو الإيجار السنوي', '٥٪', 'معقول للسوق العماني'],
    ['نمو الرواتب السنوي', '٥٪', 'تضخم + ترقيات'],
    ['معدل الخصم (NPV)', '١٠٪', 'معياري'],
    ['سعر الصرف', 'ثابت (ر.ع)', 'الريال العماني مربوط بالدولار'],
  ];
  createSheet('الافتراضات', assumptionsData);

  // Generate buffer
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function downloadExcel(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}