// src/app/sample-report/SampleReportClient.tsx
'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

// The report UI is heavy and only needed once the sample data is ready.
const Step7Report = dynamic(
  () => import('@/components/wizard/Step7Report').then((mod) => mod.Step7Report),
  {
    ssr: false,
    loading: () => (
      <div className="card p-12 text-center" role="status" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-teal mx-auto" aria-hidden="true" />
        <p className="mt-3 text-ink-muted">جاري تحميل التقرير...</p>
      </div>
    ),
  }
);

const sampleReportData = {
  project: {
    nameAr: 'مقهى الوادي',
    nameEn: 'Al Wadi Cafe',
    activityCategory: 'كافيه / قهوة مختصة',
    location: {
      governorate: 'مسقط',
      wilayat: 'مطرح',
      neighborhood: 'الخوير الجنوبية',
    },
    descriptionAr: 'كافيه متخصص في القهوة المختصة والحلويات المصنوعة يدوياً، يوفر جواً هادئاً ومناسباً للعمل والقراءة مع واي فاي سريع ومنافذ كهرباء في كل طاولة. يتميز بتحميص القهوة محلياً يومياً لضمان النضارة القصوى.',
    uspAr: 'أول كافيه في مسقط بتحميص قهوة محلي يومي، مع مساحة مصممة خصيصاً للعمل والدراسة (منافذ كهرباء، واي فاي مخصص، إضاءة مريحة للقراءة).',
  },
  executiveSummary: {
    capex: 92000,
    monthlyOpex: 9850,
    monthlyRevenue: 12600,
    breakevenMonth: 14,
    paybackMonths: 26,
    roiYear3: 38.5,
    netProfitYear3: 42000,
  },
  marketAnalysis: {
    swot: {
      strengths: [
        'موقع متميز في الخوير الجنوبية - شارع رئيسي بكثافة مشاة عالية',
        'منتج مميز: قهوة مختصة محمصة محلياً يومياً (نضارة لا تضاهى)',
        'فريق مؤسس بخبرة ٨ سنوات في إدارة المقاهي والضيافة',
        'تصميم داخلي مدروس للعمل/الدراسة: ٣٠ مقعد بمنافذ كهرباء، واي فاي ٥٠٠ ميجابت، إضاءة قابلة للتعديل',
        'برنامج ولاء رقمي من اليوم الأول يربط الشراء بالتجربة (ورش عمل، تذوق أسبوعي)',
      ],
      weaknesses: [
        'رأس مال عامل محدود (٣ أشهر فقط) قد يضغط على السيولة في الأشهر الأولى',
        'علامة تجارية جديدة بدون قاعدة عملاء مخلصة - تكاليف اكتساب عالية متوقعة',
        'تكاليف ثابتة مرتفعة: الإيجار + الرواتب = ٨٥٪ من OpEx، يرفع نقطة التعادل',
        'اعتماد على موردين رئيسيين للبن المحمص والحلويات الطازجة (مخاطر سلسلة توريد)',
        'خبرة محدودة في التسويق الرقمي وإدارة المجتمع الإلكتروني',
      ],
      opportunities: [
        'سوق القهوة المختصة في عُمان ينمو ١٨٪ سنوياً، مدفوع بتغير أذواق الشباب (٢٢-٣٥ سنة)',
        'تنويع الإيرادات: بيع بن محمص للتجزئة (هامش ٦٠٪)، ورش عمل بارستا، توصيل، شراكات B2B',
        'نموذج قابل للتكرار: ٣ أحياء مماثلة في مسقط + صحار + صلالة + نزوى خلال ٣ سنوات',
        'برنامج ولاء رقمي يبني قاعدة بيانات عملاء للتسويق المستهدف وزيادة LTV',
        'شراكات مع شركات محلية للبن (بن اليمن، بن ظفار) والحلويات (مخبز الوادي) لتقليل التكاليف',
      ],
      threats: [
        'منافسة شرسة: ستاربكس (٥٠٠م)، كوستا (٨٠٠م)، ٣ مقاهي محلية متميزة في نطاق ٢ كم',
        'تقلبات أسعار البن العالمية: ارتفعت ٦٠٪ في ٢٠٢٤، قد تستمر بالتذبذب وتضغط على الهوامش',
        'تشديد التعمين: قرارات وزارة العمل المتتالية قد ترفع تكاليف العمالة وتزيد صعوبة التوظيف',
        'ركود اقتصادي محتمل: الإنفاق الترفيهي (قهوة مختصة) أول المتأثرين',
        'تغير أذواق المستهلكين السريع: الحاجة لابتكار مستمر في القائمة',
      ],
    },
    competitors: [
      { name: 'ستاربكس - الخوير', distance: '٥٠٠م', type: 'سلسلة عالمية' },
      { name: 'كوستا كوفي - سيتي سنتر', distance: '٨٠٠م', type: 'سلسلة عالمية' },
      { name: 'مقهى بين - الحي التجاري', distance: '٣٠٠م', type: 'مقهى محلي متميز' },
      { name: 'كافيه ارت - شارع السلطان', distance: '١.٢ كم', type: 'مقهى محلي متميز' },
    ],
    targetMarket: 'الجمهور الأساسي: شباب ومحترفون ٢٢-٤٠ سنة (٦٥٪)، دخل متوسط-مرتفع، يبحثون عن "تجربة قهوة" وجو مناسب للعمل/الدراسة. القوة الشرائية: متوسط الإنفاق ٣.٥ ر.ع/زيارة، تكرار ٣-٤ مرات أسبوعاً للمخلصين. الموقع يخدم نصف قطر ٣ كم (كثافة سكانية ٤٥ ألف نسمة، ١٢ ألف موظف في مكاتب مجاورة).',
  },
  technicalStudy: {
    equipment: [
      { name: 'آلة إسبريسو لا مارزوكو (مجموعتين)', cost: 8500 },
      { name: 'مطحنة ماهر كونيج EK43 (وحدتين)', cost: 2400 },
      { name: 'ثلاجة عرض حلويات ١٢٠ سم', cost: 2800 },
      { name: 'صانع ثلج (٥٠ كجم/يوم)', cost: 1500 },
      { name: 'غسالة صحون تجارية', cost: 1800 },
      { name: 'نظام POS متكامل', cost: 1200 },
      { name: 'معدات تحميص (٥ كجم/دفعة)', cost: 4500 },
      { name: 'أخرى (خلاطات، ميزان، أدوات)', cost: 1800 },
    ],
    staff: [
      { role: 'مدير فرع', count: 1, cost: 1120 },
      { role: 'باريستا رئيسي', count: 1, cost: 670 },
      { role: 'باريستا', count: 3, cost: 1420 },
      { role: 'كاشير/خدمة عملاء', count: 2, cost: 810 },
      { role: 'عامل نظافة/مساعد', count: 1, cost: 280 },
    ],
    suppliers: [
      { name: 'بن اليمن / بن أثيوبيا', items: 'بن أخضر سبشيالتي متنوع (٣٠ كجم/شهر)' },
      { name: 'الألبان المراعي', items: 'حليب طازج كامل/منزوع الدسم، حليب شوفان، لوز (يومي)' },
      { name: 'مخبز الوادي', items: 'كرواسون، كيك، كوكيز، خبز (توريد يومي طازج)' },
      { name: 'بخاري للتجهيزات', items: 'آلات إسبريسو، مطاحن، ثلاجات، صيانة' },
      { name: 'شركة تنظيف النخبة', items: 'تنظيف يومي عميق، مواد تنظيف صديقة للبيئة' },
    ],
  },
  financials: {
    capexBreakdown: [
      {
        category: 'الديكورات والتشطيبات',
        items: [
          { name: 'أعمال كهرباء وتمديدات', cost: 18000 },
          { name: 'سباكة وصرف صحي', cost: 8000 },
          { name: 'تكييف مركزي (٣ وحدات)', cost: 12000 },
          { name: 'أرضيات (بورسلين/باركيه)', cost: 9000 },
          { name: 'دهانات وورق جدران', cost: 6000 },
          { name: 'إضاءة ديكورية وتقنية', cost: 7000 },
          { name: 'أعمال نجارة وتفصيل', cost: 10000 },
        ],
        total: 70000,
      },
      {
        category: 'المعدات والآلات',
        items: [
          { name: 'آلة إسبريسو لا مارزوكو (مجموعتين)', cost: 8500 },
          { name: 'مطحنة ماهر كونيج EK43 (وحدتين)', cost: 2400 },
          { name: 'ثلاجة عرض حلويات ١٢٠ سم', cost: 2800 },
          { name: 'صانع ثلج (٥٠ كجم/يوم)', cost: 1500 },
          { name: 'غسالة صحون تجارية', cost: 1800 },
          { name: 'نظام POS متكامل', cost: 1200 },
          { name: 'معدات تحميص (٥ كجم/دفعة)', cost: 4500 },
          { name: 'أخرى (خلاطات، ميزان، أدوات)', cost: 1800 },
        ],
        total: 24500,
      },
      {
        category: 'الأثاث والتجهيزات',
        items: [
          { name: 'طاولات وكراسي (٣٠ مقعد)', cost: 10500 },
          { name: 'كنب ومنطقة استرخاء (٣ كنبات + ٢ كراسي)', cost: 4500 },
          { name: 'طاولات قهوة وجانبية', cost: 3000 },
          { name: 'إكسسوارات ديكور (نباتات، لوحات، مرايا)', cost: 2500 },
        ],
        total: 20500,
      },
      {
        category: 'التراخيص والرسوم الحكومية',
        items: [
          { name: 'سجل تجاري + رخصة بلدية', cost: 1200 },
          { name: 'موافقة الدفاع المدني', cost: 300 },
          { name: 'موافقة البيئة', cost: 200 },
          { name: 'رخصة لافتة إعلانية', cost: 400 },
          { name: 'بطاقات صحية (٨ موظفين)', cost: 400 },
          { name: 'رسوم غرفة تجارة وصناعة', cost: 300 },
        ],
        total: 2800,
      },
      {
        category: 'مخزون الافتتاح',
        items: [
          { name: 'بن أخضر (٣٠ كجم متنوع)', cost: 540 },
          { name: 'حليب، بدائل، شرابات', cost: 800 },
          { name: 'حلويات ومخبوزات (أسبوع أول)', cost: 1200 },
          { name: 'كؤوس، أغطية، مناديل، تغليف', cost: 600 },
          { name: 'مواد تنظيف وتشغيل', cost: 360 },
        ],
        total: 3500,
      },
      {
        category: 'رأس المال العامل (٣ أشهر تشغيل)',
        items: [
          { name: 'إيجار ٣ أشهر', cost: 3600 },
          { name: 'رواتب ٣ أشهر', cost: 21600 },
          { name: 'فواتير ٣ أشهر', cost: 3600 },
          { name: 'تسويق إطلاق (٣ أشهر)', cost: 5400 },
          { name: 'احتياطي طوارئ', cost: 5000 },
        ],
        total: 39200,
      },
    ],
    opexBreakdown: [
      { category: 'الإيجار', monthly: 1200, annual: 14400 },
      { category: 'الرواتب والأجور (٨ موظفين)', monthly: 4300, annual: 51600 },
      { category: 'الفواتير (كهرباء، ماء، إنترنت)', monthly: 850, annual: 10200 },
      { category: 'تكلفة البضاعة المباعة (٣٥٪)', monthly: 4410, annual: 52920 },
      { category: 'التسويق والإعلان (٥٪)', monthly: 630, annual: 7560 },
      { category: 'الصيانة والتنظيف', monthly: 600, annual: 7200 },
      { category: 'التأمين', monthly: 150, annual: 1800 },
      { category: 'مصاريف متنوعة', monthly: 300, annual: 3600 },
    ],
    projections: [
      { year: 'السنة ١', revenue: 151200, opex: 118080, netProfit: 33120, cumulative: -58880 },
      { year: 'السنة ٢', revenue: 181440, opex: 123984, netProfit: 57456, cumulative: -1424 },
      { year: 'السنة ٣', revenue: 204120, opex: 129892, netProfit: 74228, cumulative: 72804 },
      { year: 'السنة ٤', revenue: 224532, opex: 136387, netProfit: 88145, cumulative: 160949 },
      { year: 'السنة ٥', revenue: 246985, opex: 143206, netProfit: 103779, cumulative: 264728 },
    ],
    kpis: {
      npv: 89450,
      irr: 32.5,
      profitMargin: 36.4,
      cashFlowCoverage: 1.7,
    },
  },
  generatedAt: new Date().toISOString(),
};

export function SampleReportClient() {
  const handleDownloadPDF = React.useCallback(async () => {
    alert('في النسخة الكاملة: يتم توليد ملف PDF احترافي وتنزيله');
  }, []);

  const handleDownloadExcel = React.useCallback(async () => {
    alert('في النسخة الكاملة: يتم توليد ملف Excel قابل للتعديل وتنزيله');
  }, []);

  const handleShare = React.useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: 'نموذج تقرير دراسة جدوى: مقهى الوادي',
        text: 'تقرير جدوى كامل لمشروع كافيه في الخوير، مسقط - رأس المال: ٩٢،٠٠٠ ر.ع، التعادل: ١٤ شهر',
      });
    }
  }, []);

  const handleEdit = React.useCallback(() => {
    alert('في النسخة الكاملة: العودة لخطوة المراجعة لتعديل البيانات');
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-slate bg-paper/95 backdrop-blur sticky top-0 z-40 no-print">
        <div className="section py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2" aria-label="مَسَاق - الرئيسية">
            <svg className="h-8 w-8 text-teal" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M17 8h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4"/><path d="M3 8h4a2 2 0 0 0 2 2v4a2 2 0 0 0-2 2H3"/><path d="M9 16a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2"/><path d="M9 4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2"/><line x1="9" y1="12" x2="15" y2="12"/></svg>
            <span className="font-display text-h3 text-ink">مَسَاق</span>
          </a>
          <nav className="flex items-center gap-2">
            <a href="/wizard" className="btn-primary text-body-sm">إنشاء دراسة جديدة</a>
          </nav>
        </div>
      </header>

      <main className="py-8">
        <Step7Report
          reportData={sampleReportData}
          onDownloadPDF={handleDownloadPDF}
          onDownloadExcel={handleDownloadExcel}
          onShare={handleShare}
          onEdit={handleEdit}
          isDownloading={false}
        />
      </main>

      <footer className="bg-ink text-slate-300 py-8 no-print" role="contentinfo">
        <div className="section text-center text-body-sm">
          <p>هذا نموذج توضيحي لتقرير دراسة جدوى يُولد من منصة مَسَاق</p>
          <p className="mt-2">© ٢٠٢٤ مَسَاق. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}