// src/lib/export-pdf.ts
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency, formatNumber } from './utils';
import type { ReportData } from '@/components/wizard/Step7Report';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export function generateFeasibilityPDF(reportData: ReportData): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Register Arabic font (in production, add Noto Sans Arabic TTF)
  // doc.addFont('NotoSansArabic-Regular.ttf', 'NotoSansArabic', 'normal');
  // doc.addFont('NotoSansArabic-Bold.ttf', 'NotoSansArabic', 'bold');

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;

  let y = margin;

  // Helper functions
  const addText = (text: string, x: number, yPos: number, options: { fontSize?: number; fontStyle?: string; color?: [number, number, number]; align?: 'left' | 'center' | 'right' } = {}) => {
    doc.setFontSize(options.fontSize || 10);
    doc.setFont('helvetica', options.fontStyle || 'normal');
    if (options.color) doc.setTextColor(...options.color);
    else doc.setTextColor(15, 23, 42);
    doc.text(text, x, yPos, { align: options.align || 'left' });
  };

  const addHeading = (text: string, level: 1 | 2 | 3) => {
    const sizes = { 1: 18, 2: 14, 3: 12 };
    doc.setFontSize(sizes[level]);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(13, 148, 136); // Teal
    y += level === 1 ? 10 : 6;
    doc.text(text, margin, y);
    y += 6;
    // Underline for h1/h2
    if (level <= 2) {
      doc.setDrawColor(13, 148, 136);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 4;
    }
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // ============ COVER PAGE ============
  doc.setFillColor(13, 148, 136);
  doc.rect(0, 0, pageWidth, 80, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('دراسة جدوى', pageWidth / 2, 35, { align: 'center' });

  doc.setFontSize(20);
  doc.setFont('helvetica', 'normal');
  doc.text(reportData.project.nameAr, pageWidth / 2, 55, { align: 'center' });

  doc.setFontSize(12);
  doc.text(`${reportData.project.activityCategory} • ${reportData.project.location.wilayat}، ${reportData.project.location.governorate}`, pageWidth / 2, 70, { align: 'center' });

  y = 100;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  addText(`تاريخ التوليد: ${new Date(reportData.generatedAt).toLocaleDateString('ar-OM', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, y);
  y += 8;
  addText('معدة بواسطة: منصة مَسَاق للدراسات الاستثمارية', margin, y);
  y += 8;
  addText('سرية - للاستخدام الداخلي فقط', margin, y);

  doc.addPage();
  y = margin;

  // ============ TABLE OF CONTENTS ============
  addHeading('فهرس المحتويات', 1);
  const toc = [
    '1. الملخص التنفيذي',
    '2. الدراسة السوقية والتسويقية',
    '   2.1 تحليل SWOT',
    '   2.2 تحليل المنافسين',
    '   2.3 السوق المستهدف وخطة التسويق',
    '3. الدراسة الفنية والتشغيلية',
    '   3.1 المعدات والآلات',
    '   3.2 الهيكل التنظيمي والعمالة',
    '   3.3 الموردون ومتطلبات الموقع',
    '4. الدراسة المالية المتكاملة',
    '   4.1 التكاليف الرأسمالية (CapEx)',
    '   4.2 التكاليف التشغيلية (OpEx)',
    '   4.3 التوقعات المالية (٥ سنوات)',
    '   4.4 المؤشرات المالية الرئيسية',
  ];
  toc.forEach(item => {
    checkPageBreak(6);
    addText(item, margin + (item.startsWith('   ') ? 10 : 0), y);
    y += 6;
  });

  doc.addPage();
  y = margin;

  // ============ 1. EXECUTIVE SUMMARY ============
  addHeading('1. الملخص التنفيذي', 1);

  const { executiveSummary, project } = reportData;

  checkPageBreak(40);
  addText('وصف المشروع', margin, y, { fontStyle: 'bold', fontSize: 11 });
  y += 6;
  addText(project.descriptionAr, margin, y, { fontSize: 10 });
  y += 12;

  addText('القيمة المضافة الفريدة (USP)', margin, y, { fontStyle: 'bold', fontSize: 11 });
  y += 6;
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(180, 83, 9); // Copper
  addText(project.uspAr, margin, y, { fontSize: 10 });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  y += 12;

  // KPI Table
  const kpiData = [
    ['المؤشر', 'القيمة'],
    ['إجمالي الاستثمار الرأسمالي (CapEx)', formatCurrency(executiveSummary.capex)],
    ['التكاليف التشغيلية الشهرية (OpEx)', formatCurrency(executiveSummary.monthlyOpex)],
    ['الإيرادات الشهرية المتوقعة (الأساسية)', formatCurrency(executiveSummary.monthlyRevenue)],
    ['نقطة التعادل', `${executiveSummary.breakevenMonth} شهر`],
    ['فترة استرداد رأس المال', `${executiveSummary.paybackMonths} شهر`],
    ['العائد على الاستثمار (السنة ٣)', `${formatNumber(executiveSummary.roiYear3)}%`],
    ['صافي الربح المتوقع (السنة ٣)', formatCurrency(executiveSummary.netProfitYear3)],
  ];

  doc.autoTable({
    startY: y,
    head: [kpiData[0]],
    body: kpiData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 240, 232] }, // Sand
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 80 }, 1: { halign: 'right', cellWidth: 'auto' } },
    margin: { left: margin, right: margin },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Recommendation
  checkPageBreak(30);
  addHeading('التوصية الاستثمارية', 2);
  const roi = executiveSummary.roiYear3;
  const recommendation = roi > 25 ? 'قوية - المشروع جدير بالاستثمار' : roi > 15 ? 'مقبولة - يحتاج مراجعة بعض الافتراضات' : 'ضعيفة - يتطلب إعادة هيكلة النموذج';
  const recColor = roi > 25 ? [5, 150, 105] : roi > 15 ? [180, 83, 9] : [220, 38, 38];
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  addText(`بناءً على التحليل المالي والدراسة السوقية، يُظهر مشروع ${project.nameAr} جدوى استثمارية ${recommendation}.`, margin, y);
  y += 6;
  doc.setTextColor(...recColor);
  doc.setFont('helvetica', 'bold');
  addText(`نقطة التعادل متوقعة في الشهر ${executiveSummary.breakevenMonth} (${Math.ceil(executiveSummary.breakevenMonth / 12)} سنة).`, margin, y);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  y += 12;

  // ============ 2. MARKET ANALYSIS ============
  doc.addPage();
  y = margin;
  addHeading('2. الدراسة السوقية والتسويقية', 1);

  // 2.1 SWOT
  addHeading('2.1 تحليل SWOT', 2);
  const { marketAnalysis } = reportData;

  const swotSections = [
    { title: 'نقاط القوة (Strengths)', items: marketAnalysis.swot.strengths, color: [5, 150, 105] },
    { title: 'نقاط الضعف (Weaknesses)', items: marketAnalysis.swot.weaknesses, color: [220, 38, 38] },
    { title: 'الفرص (Opportunities)', items: marketAnalysis.swot.opportunities, color: [13, 148, 136] },
    { title: 'التهديدات (Threats)', items: marketAnalysis.swot.threats, color: [180, 83, 9] },
  ];

  swotSections.forEach(section => {
    checkPageBreak(20 + section.items.length * 6);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...section.color);
    addText(section.title, margin, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    y += 6;
    section.items.forEach(item => {
      checkPageBreak(6);
      addText(`• ${item}`, margin + 5, y, { fontSize: 9 });
      y += 5;
    });
    y += 4;
  });

  // 2.2 Competitors
  doc.addPage();
  y = margin;
  addHeading('2.2 تحليل المنافسين المباشرين', 2);

  const competitorData = [
    ['المنافس', 'المسافة', 'النوع', 'ملاحظات'],
    ...marketAnalysis.competitors.map(c => [c.name, c.distance, c.type, 'منافس مباشر في نفس الحي']),
  ];

  doc.autoTable({
    startY: y,
    head: [competitorData[0]],
    body: competitorData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9 },
    margin: { left: margin, right: margin },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 2.3 Target Market & Marketing
  checkPageBreak(40);
  addHeading('2.3 السوق المستهدف وخطة التسويق', 2);
  addText('الجمهور المستهدف:', margin, y, { fontStyle: 'bold' });
  y += 6;
  addText(marketAnalysis.targetMarket, margin, y, { fontSize: 9 });
  y += 12;

  addText('خطة التسويق والافتتاح (مراحل):', margin, y, { fontStyle: 'bold' });
  y += 6;
  const marketingPhases = [
    'ما قبل الافتتاح (٤-٦ أسابيع): بناء الترقب عبر وسائل التواصل، دعوات للمؤثرين المحليين، عروض حجز مسبق.',
    'أسبوع الافتتاح: عروض خاصة، شراكات مع جهات محلية، تغطية إعلامية.',
    'الشهر الأول: برنامج ولاء، ورش عمل قهوة، فعاليات مجتمعية.',
    'الشهور ٢-٦: تحسين القائمة بناءً على الملاحظات، توسع في التوصيل، شراكات B2B.',
    'السنة الأولى: تقييم أداء الفروع، دراسة جدوى فرع ثاني، علامة تجارية للبن المحمص.',
  ];
  marketingPhases.forEach((phase, i) => {
    checkPageBreak(6);
    addText(`${i + 1}. ${phase}`, margin + 5, y, { fontSize: 9 });
    y += 6;
  });

  // ============ 3. TECHNICAL STUDY ============
  doc.addPage();
  y = margin;
  addHeading('3. الدراسة الفنية والتشغيلية', 1);

  // 3.1 Equipment
  addHeading('3.1 المعدات والآلات الرئيسية', 2);
  const { technicalStudy } = reportData;

  const equipmentData = [
    ['المعدة', 'الكمية', 'التكلفة (ر.ع)', 'ملاحظات'],
    ...technicalStudy.equipment.map(e => [e.name, '1', formatCurrency(e.cost), 'مُدرج في CapEx']),
    ['الإجمالي', '', formatCurrency(technicalStudy.equipment.reduce((s, e) => s + e.cost, 0)), ''],
  ];

  doc.autoTable({
    startY: y,
    head: [equipmentData[0]],
    body: equipmentData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9 },
    margin: { left: margin, right: margin },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 3.2 Staff
  checkPageBreak(40);
  addHeading('3.2 الهيكل التنظيمي والعمالة', 2);

  const staffData = [
    ['الوظيفة', 'العدد', 'الراتب الأساسي (ر.ع)', 'التكلفة الشهرية الإجمالية (ر.ع)'],
    ...technicalStudy.staff.map(s => [s.role, s.count.toString(), formatCurrency(s.cost / s.count), formatCurrency(s.cost)]),
    ['الإجمالي', technicalStudy.staff.reduce((sum, s) => sum + s.count, 0).toString(), '', formatCurrency(technicalStudy.staff.reduce((s, e) => s + e.cost, 0))],
  ];

  doc.autoTable({
    startY: y,
    head: [staffData[0]],
    body: staffData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9 },
    margin: { left: margin, right: margin },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 3.3 Suppliers & Site Requirements
  checkPageBreak(40);
  addHeading('3.3 الموردون المحتملون', 2);
  technicalStudy.suppliers.forEach((sup, i) => {
    checkPageBreak(6);
    addText(`${i + 1}. ${sup.name} — ${sup.items}`, margin + 5, y, { fontSize: 9 });
    y += 5;
  });

  y += 4;
  addHeading('3.4 متطلبات الموقع الأساسية', 2);
  const siteReqs = [
    'مساحة لا تقل عن ٨٠ م² مع واجهة لا تقل عن ٦ أمتار',
    'توفر كهرباء ثلاثية الطور (٣٨٠ فولت) للمعدات الثقيلة',
    'صرف صحي مناسب للمطابخ التجارية',
    'تهوية مركزية ونظام سحب دهون معتمد من البلدية',
    'مواقف سيارات قريبة أو خدمة فاليه',
    'إمكانية تركيب لافتة خارجية مرئية',
  ];
  siteReqs.forEach(req => {
    checkPageBreak(5);
    addText(`• ${req}`, margin + 5, y, { fontSize: 9 });
    y += 5;
  });

  // ============ 4. FINANCIALS ============
  doc.addPage();
  y = margin;
  addHeading('4. الدراسة المالية المتكاملة', 1);

  const { financials } = reportData;

  // 4.1 CapEx Breakdown
  addHeading('4.1 التكاليف الرأسمالية (CapEx) - تفصيل', 2);

  financials.capexBreakdown.forEach(cat => {
    checkPageBreak(15 + cat.items.length * 5);
    addText(cat.category, margin, y, { fontStyle: 'bold', fontSize: 10 });
    y += 5;

    const catData = [
      ['البند', 'التكلفة (ر.ع)'],
      ...cat.items.map(item => [item.name, formatCurrency(item.cost)]),
      ['إجمالي الفئة', formatCurrency(cat.total)],
    ];

    doc.autoTable({
      startY: y,
      head: [catData[0]],
      body: catData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [13, 148, 136], textColor: 255 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: { 0: { cellWidth: 'auto' }, 1: { halign: 'right', cellWidth: 40 } },
      margin: { left: margin, right: margin },
      tableWidth: 'auto',
    });
    y = (doc as any).lastAutoTable.finalY + 4;
  });

  // Grand Total CapEx
  checkPageBreak(10);
  const totalCapEx = financials.capexBreakdown.reduce((s, c) => s + c.total, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  addText(`إجمالي CapEx: ${formatCurrency(totalCapEx)}`, margin, y, { fontStyle: 'bold' });
  y += 10;

  // 4.2 OpEx Breakdown
  doc.addPage();
  y = margin;
  addHeading('4.2 التكاليف التشغيلية (OpEx) - تفصيل سنوي', 2);

  const opexData = [
    ['الفئة', 'شهري (ر.ع)', 'سنوي (ر.ع)', '% من الإجمالي'],
    ...financials.opexBreakdown.map(o => [
      o.category,
      formatCurrency(o.monthly),
      formatCurrency(o.annual),
      `${formatNumber(financials.opexBreakdown.reduce((s, x) => s + x.annual, 0) > 0 ? (o.annual / financials.opexBreakdown.reduce((s, x) => s + x.annual, 0)) * 100 : 0)}%`,
    ]),
    ['الإجمالي', formatCurrency(financials.opexBreakdown.reduce((s, o) => s + o.monthly, 0)), formatCurrency(financials.opexBreakdown.reduce((s, o) => s + o.annual, 0)), '100%'],
  ];

  doc.autoTable({
    startY: y,
    head: [opexData[0]],
    body: opexData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9 },
    margin: { left: margin, right: margin },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 4.3 Projections
  checkPageBreak(60);
  addHeading('4.3 التوقعات المالية (٥ سنوات) - سيناريو متوسط', 2);

  const projData = [
    ['السنة', 'الإيرادات', 'التكاليف التشغيلية', 'الإهلاك (تقديري)', 'صافي الربح', 'هامش الربح', 'النقد التراكمي'],
    ...financials.projections.map(p => [
      p.year,
      formatCurrency(p.revenue),
      formatCurrency(p.opex),
      formatCurrency(Math.round(p.revenue * 0.05)),
      formatCurrency(p.netProfit),
      p.revenue > 0 ? `${formatNumber((p.netProfit / p.revenue) * 100)}%` : '—',
      formatCurrency(p.cumulative),
    ]),
  ];

  doc.autoTable({
    startY: y,
    head: [projData[0]],
    body: projData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 8, cellPadding: 2 },
    margin: { left: margin, right: margin },
    columnStyles: { 0: { fontStyle: 'bold' }, 4: { fontStyle: 'bold' }, 6: { fontStyle: 'bold' } },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // 4.4 KPIs
  doc.addPage();
  y = margin;
  addHeading('4.4 المؤشرات المالية الرئيسية', 2);

  const kpiTable = [
    ['المؤشر', 'القيمة', 'التقييم'],
    ['صافي القيمة الحالية (NPV @ 10%)', formatCurrency(financials.kpis.npv), financials.kpis.npv >= 0 ? 'إيجابي ✓' : 'سلبي ✗'],
    ['معدل العائد الداخلي (IRR)', `${formatNumber(financials.kpis.irr)}%`, financials.kpis.irr > 20 ? 'ممتاز' : financials.kpis.irr > 12 ? 'جيد' : 'منخفض'],
    ['هامش الربح الصافي (سنة ٣)', `${formatNumber(financials.kpis.profitMargin)}%`, financials.kpis.profitMargin > 15 ? 'قوي' : financials.kpis.profitMargin > 8 ? 'مقبول' : 'ضعيف'],
    ['تغطية التدفقات النقدية', `${formatNumber(financials.kpis.cashFlowCoverage)}x`, financials.kpis.cashFlowCoverage > 1.2 ? 'مريح' : financials.kpis.cashFlowCoverage > 1 ? 'مقبول' : 'ضيق'],
    ['فترة الاسترداد', `${executiveSummary.paybackMonths} شهر`, executiveSummary.paybackMonths <= 24 ? 'سريع' : executiveSummary.paybackMonths <= 36 ? 'مقبول' : 'بطيء'],
    ['نقطة التعادل', `${executiveSummary.breakevenMonth} شهر`, executiveSummary.breakevenMonth <= 18 ? 'ممتاز' : executiveSummary.breakevenMonth <= 30 ? 'جيد' : 'يحتاج تسريع'],
  ];

  doc.autoTable({
    startY: y,
    head: [kpiTable[0]],
    body: kpiTable.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [13, 148, 136], textColor: 255 },
    styles: { fontSize: 9 },
    margin: { left: margin, right: margin },
  });
  y = (doc as any).lastAutoTable.finalY + 15;

  // Footer note
  checkPageBreak(20);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  addText('ملاحظة: هذه الدراسة مبنية على افتراضات وتقديرات. يُنصح بمراجعة مستشار مالي معتمد قبل اتخاذ قرارات استثمارية.', margin, y, { align: 'center' });
  y += 5;
  addText('مَسَاق - منصة دراسات الجدوى الذكية للمشاريع الناشئة في سلطنة عُمان', margin, y, { align: 'center' });

  // Generate blob
  const pdfBlob = doc.output('blob');
  return pdfBlob;
}

export function downloadPDF(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}