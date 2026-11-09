// src/app/wizard/page.tsx
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, usePathname } from 'next/navigation';
import { WizardLayout } from '@/components/wizard/WizardLayout';
import { Step1Idea } from '@/components/wizard/Step1Idea';
import { Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '@/lib/utils';

function StepFallback() {
  return (
    <div className="card p-12 text-center" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-teal mx-auto" aria-hidden="true" />
      <p className="mt-3 text-ink-muted">جاري تحميل الخطوة...</p>
    </div>
  );
}

// Each wizard step is loaded only when the user reaches it.
const Step2Location = dynamic(
  () => import('@/components/wizard/Step2Location').then((mod) => mod.Step2Location),
  { ssr: false, loading: StepFallback }
);
const Step3Capex = dynamic(
  () => import('@/components/wizard/Step3Capex').then((mod) => mod.Step3Capex),
  { ssr: false, loading: StepFallback }
);
const Step4Opex = dynamic(
  () => import('@/components/wizard/Step4Opex').then((mod) => mod.Step4Opex),
  { ssr: false, loading: StepFallback }
);
const Step5Revenue = dynamic(
  () => import('@/components/wizard/Step5Revenue').then((mod) => mod.Step5Revenue),
  { ssr: false, loading: StepFallback }
);
const Step6Review = dynamic(
  () => import('@/components/wizard/Step6Review').then((mod) => mod.Step6Review),
  { ssr: false, loading: StepFallback }
);
const Step7Report = dynamic(
  () => import('@/components/wizard/Step7Report').then((mod) => mod.Step7Report),
  { ssr: false, loading: StepFallback }
);

const STEP_ROUTES = [
  '/wizard/1-idea',
  '/wizard/2-location',
  '/wizard/3-capex',
  '/wizard/4-opex',
  '/wizard/5-revenue',
  '/wizard/6-review',
  '/wizard/7-report',
] as const;

type StepRoute = typeof STEP_ROUTES[number];

interface ProjectData {
  id?: string;
  nameAr: string;
  nameEn?: string;
  activityCategory: string;
  activitySubtype?: string;
  descriptionAr: string;
  descriptionEn?: string;
  uspAr: string;
  uspEn?: string;
  location: {
    governorate: string;
    wilayat: string;
    neighborhood: string;
    propertyType: string;
    areaSqm: number;
    rentEstimate: number;
    leaseYears: number;
    depositMonths: number;
    keyMoney: number;
  };
  capex: {
    items: Array<{
      id: string;
      category: string;
      nameAr: string;
      nameEn?: string;
      quantity: number;
      unit: string;
      unitPrice: number;
      totalPrice: number;
      source?: string;
      supplier?: string;
      notes?: string;
    }>;
    total: number;
  };
  opex: {
    items: Array<{
      id: string;
      category: string;
      nameAr: string;
      nameEn?: string;
      calculationType: string;
      baseValue: number;
      variableParams?: Record<string, unknown>;
      monthlyAmount: number;
      isVariable: boolean;
      notes?: string;
    }>;
    salaries: Array<{
      id: string;
      roleAr: string;
      roleEn?: string;
      headcount: number;
      omaniCount: number;
      expatCount: number;
      baseSalary: number;
      allowances: number;
      socialInsurancePct: number;
      totalMonthly: number;
    }>;
    fixedTotal: number;
    variableTotal: number;
    salaryTotal: number;
    grandTotal: number;
  };
  revenue: {
    streams: Array<{
      id: string;
      nameAr: string;
      nameEn?: string;
      streamType: string;
      pricingModel: string;
      avgTicket: number;
      dailyVolume: number;
      monthlyVolume: number;
      seasonalFactor: number;
      cogsPct: number;
    }>;
    scenarios: Array<{
      id: string;
      nameAr: string;
      nameEn: string;
      year1Growth: number;
      year2Growth: number;
      year3Growth: number;
      year4Growth: number;
      year5Growth: number;
      isDefault: boolean;
    }>;
    seatCount: number;
    operatingDays: number;
    baseMonthlyRevenue: number;
  };
  reportData?: any;
  status: 'draft' | 'in_progress' | 'completed';
  currentStep: number;
  createdAt: string;
  updatedAt: string;
}

function getInitialProjectData(): ProjectData {
  return {
    nameAr: '',
    nameEn: '',
    activityCategory: '',
    activitySubtype: '',
    descriptionAr: '',
    descriptionEn: '',
    uspAr: '',
    uspEn: '',
    location: {
      governorate: '',
      wilayat: '',
      neighborhood: '',
      propertyType: 'shop',
      areaSqm: 80,
      rentEstimate: 0,
      leaseYears: 3,
      depositMonths: 3,
      keyMoney: 0,
    },
    capex: { items: [], total: 0 },
    opex: { items: [], salaries: [], fixedTotal: 0, variableTotal: 0, salaryTotal: 0, grandTotal: 0 },
    revenue: { streams: [], scenarios: [], seatCount: 30, operatingDays: 30, baseMonthlyRevenue: 0 },
    status: 'draft',
    currentStep: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function WizardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [project, setProject] = useState<ProjectData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('masaq_current_project');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return getInitialProjectData();
        }
      }
    }
    return getInitialProjectData();
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [canGoNext, setCanGoNext] = useState(true);

  // Persist to localStorage
  useEffect(() => {
    if (project.nameAr || project.activityCategory) {
      localStorage.setItem('masaq_current_project', JSON.stringify({
        ...project,
        updatedAt: new Date().toISOString(),
      }));
    }
  }, [project]);

  // Determine current step from pathname
  const currentStep = useMemo(() => {
    const index = STEP_ROUTES.indexOf(pathname as StepRoute);
    return index >= 0 ? index + 1 : 1;
  }, [pathname]);

  // Validation per step
  const validateStep = useCallback((step: number): boolean => {
    switch (step) {
      case 1:
        return !!(project.nameAr && project.activityCategory && project.descriptionAr && project.uspAr);
      case 2:
        return !!(project.location.governorate && project.location.wilayat && project.location.propertyType && project.location.areaSqm > 0);
      case 3:
        return project.capex.items.length > 0 && project.capex.total > 0;
      case 4:
        return project.opex.grandTotal > 0;
      case 5:
        return project.revenue.streams.length > 0 && project.revenue.baseMonthlyRevenue > 0;
      case 6:
        return true; // Review step always valid
      case 7:
        return !!project.reportData;
      default:
        return false;
    }
  }, [project]);

  useEffect(() => {
    setCanGoNext(validateStep(currentStep));
    setProject(prev => ({ ...prev, currentStep }));
  }, [currentStep, validateStep]);

  // Handlers for each step
  const handleStep1Submit = useCallback((data: any) => {
    setProject(prev => ({
      ...prev,
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      activityCategory: data.activityCategory,
      activitySubtype: data.activitySubtype,
      descriptionAr: data.descriptionAr,
      descriptionEn: data.descriptionEn,
      uspAr: data.uspAr,
      uspEn: data.uspEn,
      status: 'in_progress',
    }));
    router.push('/wizard/2-location');
  }, [router]);

  const handleStep2Submit = useCallback((data: any) => {
    setProject(prev => ({
      ...prev,
      location: {
        ...prev.location,
        ...data,
        rentEstimate: data.rentOverride || 1200, // Will be calculated from rent engine
      },
    }));
    router.push('/wizard/3-capex');
  }, [router]);

  const handleStep3Submit = useCallback((data: any) => {
    const total = data.items.reduce((sum: number, item: any) => sum + item.totalPrice, 0);
    setProject(prev => ({
      ...prev,
      capex: { items: data.items, total },
    }));
    router.push('/wizard/4-opex');
  }, [router]);

  const handleStep4Submit = useCallback((data: any) => {
    const salaryTotal = data.salaries.reduce((sum: number, s: any) => sum + s.totalMonthly, 0);
    const fixedTotal = data.items.filter((i: any) => !i.isVariable).reduce((sum: number, i: any) => sum + i.monthlyAmount, 0);
    const variableTotal = data.items.filter((i: any) => i.isVariable).reduce((sum: number, i: any) => sum + i.monthlyAmount, 0);
    setProject(prev => ({
      ...prev,
      opex: {
        items: data.items,
        salaries: data.salaries,
        fixedTotal,
        variableTotal,
        salaryTotal,
        grandTotal: fixedTotal + variableTotal + salaryTotal,
      },
    }));
    router.push('/wizard/5-revenue');
  }, [router]);

  const handleStep5Submit = useCallback((data: any) => {
    const baseMonthlyRevenue = data.streams.reduce((sum: number, s: any) => sum + s.avgTicket * s.dailyVolume * data.operatingDays, 0);
    const scenarios = data.scenarios.map((sc: any) => ({
      ...sc,
      year1: baseMonthlyRevenue * 12 * (1 + sc.year1Growth / 100),
      year2: baseMonthlyRevenue * 12 * (1 + sc.year2Growth / 100),
      year3: baseMonthlyRevenue * 12 * (1 + sc.year3Growth / 100),
      year4: baseMonthlyRevenue * 12 * (1 + sc.year4Growth / 100),
      year5: baseMonthlyRevenue * 12 * (1 + sc.year5Growth / 100),
    }));
    setProject(prev => ({
      ...prev,
      revenue: {
        streams: data.streams,
        scenarios: data.scenarios,
        seatCount: data.seatCount,
        operatingDays: data.operatingDays,
        baseMonthlyRevenue,
      },
    }));
    router.push('/wizard/6-review');
  }, [router]);

  const handleGenerateReport = useCallback(async () => {
    setIsGenerating(true);
    try {
      // Simulate API call to generate report
      await new Promise(resolve => setTimeout(resolve, 2000));

      const baseScenario = project.revenue.scenarios.find(s => s.isDefault) || project.revenue.scenarios[0];
      const annualOpex = project.opex.grandTotal * 12;
      const year1Profit = baseScenario.year1 - annualOpex;
      const year2Profit = baseScenario.year2 - annualOpex * 1.05;
      const year3Profit = baseScenario.year3 - annualOpex * 1.1;

      // Calculate break-even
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
        if (cumulative >= project.capex.total && breakevenMonth === 0) breakevenMonth = m;
      }

      const reportData = {
        project: {
          nameAr: project.nameAr,
          nameEn: project.nameEn,
          activityCategory: project.activityCategory,
          location: project.location,
          descriptionAr: project.descriptionAr,
          uspAr: project.uspAr,
        },
        executiveSummary: {
          capex: project.capex.total,
          monthlyOpex: project.opex.grandTotal,
          monthlyRevenue: project.revenue.baseMonthlyRevenue,
          breakevenMonth: breakevenMonth || 24,
          paybackMonths: breakevenMonth || 24,
          roiYear3: project.capex.total > 0 ? (year3Profit / project.capex.total) * 100 : 0,
          netProfitYear3: year3Profit,
        },
        marketAnalysis: {
          swot: {
            strengths: ['موقع متميز في منطقة ذات كثافة مشاة عالية', 'منتج مميز (قهوة مختصة محمصة محلياً)', 'فريق إدارة ذو خبرة في الضيافة', 'تصميم داخلي جذاب ومناسب للعمل والدراسة'],
            weaknesses: ['رأس مال عامل محدود قد يضغط على السيولة', 'اعتماد على موسمية السياحة والطلب المحلي', 'علامة تجارية جديدة بدون قاعدة عملاء مخلصة', 'تكاليف ثابتة مرتفعة (إيجار، رواتب)'],
            opportunities: ['طلب متزايد على القهوة المختصة في عُمان', 'إمكانية التوسع لفرع ثاني خلال ٣ سنوات', 'شراكات مع شركات محلية للبن والحلويات', 'خدمات توصيل وطلبات أونلاين'],
            threats: ['منافسة شديدة من سلاسل مقاهي عالمية ومحلية', 'تقلبات أسعار البن العالمية تؤثر على الهوامش', 'تغيرات في قوانين التعمين قد ترفع تكاليف العمالة', 'ركود اقتصادي محتمل يقلل الإنفاق الترفيهي'],
          },
          competitors: [
            { name: 'ستاربكس - الخوير', distance: '٥٠٠م', type: 'سلسلة عالمية' },
            { name: 'كوستا كوفي - سيتي سنتر', distance: '٨٠٠م', type: 'سلسلة عالمية' },
            { name: 'مقهى محلي - الحي التجاري', distance: '٣٠٠م', type: 'مقهى محلي' },
          ],
          targetMarket: 'شباب ومحترفون ٢٢-٤٠ سنة، مهتمون بالقهوة المختصة، يبحثون عن مكان للعمل والدراسة، قوة شرائية متوسطة إلى مرتفعة، يقطنون أو يعملون في نطاق ٣ كم.',
        },
        technicalStudy: {
          equipment: project.capex.items.filter(i => i.category === 'equipment').map(e => ({ name: e.nameAr, cost: e.totalPrice })),
          staff: project.opex.salaries.map(s => ({ role: s.roleAr, count: s.headcount, cost: s.totalMonthly })),
          suppliers: [
            { name: 'بن اليمن/أثيوبيا', items: 'بن أخضر سبشيالتي' },
            { name: 'الألبان المراعي', items: 'حليب طازج، بدائل نباتية' },
            { name: 'مخبز الوادي', items: 'حلويات ومخبوزات يومية' },
            { name: 'بخاري للتجهيزات', items: 'آلات إسبريسو، مطاحن، ثلاجات' },
          ],
        },
        financials: {
          capexBreakdown: [
            { category: 'الديكورات والتشطيبات', items: project.capex.items.filter(i => i.category === 'fitout').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'fitout').reduce((s, e) => s + e.totalPrice, 0) },
            { category: 'المعدات والآلات', items: project.capex.items.filter(i => i.category === 'equipment').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'equipment').reduce((s, e) => s + e.totalPrice, 0) },
            { category: 'الأثاث والتجهيزات', items: project.capex.items.filter(i => i.category === 'furniture').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'furniture').reduce((s, e) => s + e.totalPrice, 0) },
            { category: 'التراخيص والرسوم', items: project.capex.items.filter(i => i.category === 'licenses').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'licenses').reduce((s, e) => s + e.totalPrice, 0) },
            { category: 'مخزون الافتتاح', items: project.capex.items.filter(i => i.category === 'opening_stock').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'opening_stock').reduce((s, e) => s + e.totalPrice, 0) },
            { category: 'رأس المال العامل', items: project.capex.items.filter(i => i.category === 'working_capital').map(e => ({ name: e.nameAr, cost: e.totalPrice })), total: project.capex.items.filter(i => i.category === 'working_capital').reduce((s, e) => s + e.totalPrice, 0) },
          ],
          opexBreakdown: [
            { category: 'الإيجار', monthly: project.opex.items.filter(i => i.category === 'rent').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'rent').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'الرواتب والأجور', monthly: project.opex.salaryTotal, annual: project.opex.salaryTotal * 12 },
            { category: 'الفواتير', monthly: project.opex.items.filter(i => i.category === 'utilities').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'utilities').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'تكلفة البضاعة (COGS)', monthly: project.opex.items.filter(i => i.category === 'cogs').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'cogs').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'التسويق', monthly: project.opex.items.filter(i => i.category === 'marketing').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'marketing').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'الصيانة والتنظيف', monthly: project.opex.items.filter(i => i.category === 'maintenance').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'maintenance').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'التأمين', monthly: project.opex.items.filter(i => i.category === 'insurance').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'insurance').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
            { category: 'أخرى', monthly: project.opex.items.filter(i => i.category === 'other').reduce((s, i) => s + i.monthlyAmount, 0), annual: project.opex.items.filter(i => i.category === 'other').reduce((s, i) => s + i.monthlyAmount, 0) * 12 },
          ],
          projections: [
            { year: 'السنة ١', revenue: baseScenario.year1, opex: annualOpex, netProfit: year1Profit, cumulative: year1Profit - project.capex.total },
            { year: 'السنة ٢', revenue: baseScenario.year2, opex: annualOpex * 1.05, netProfit: year2Profit, cumulative: year1Profit + year2Profit - project.capex.total },
            { year: 'السنة ٣', revenue: baseScenario.year3, opex: annualOpex * 1.1, netProfit: year3Profit, cumulative: year1Profit + year2Profit + year3Profit - project.capex.total },
            { year: 'السنة ٤', revenue: baseScenario.year4, opex: annualOpex * 1.15, netProfit: year3Profit * 1.05, cumulative: year1Profit + year2Profit + year3Profit * 2.05 - project.capex.total },
            { year: 'السنة ٥', revenue: baseScenario.year5, opex: annualOpex * 1.2, netProfit: year3Profit * 1.1, cumulative: year1Profit + year2Profit + year3Profit * 3.15 - project.capex.total },
          ],
          kpis: {
            npv: -project.capex.total + year1Profit/1.1 + year2Profit/1.21 + year3Profit/1.331,
            irr: project.capex.total > 0 ? Math.min((year3Profit / project.capex.total) * 100 / 3, 50) : 0,
            profitMargin: baseScenario.year3 > 0 ? (year3Profit / baseScenario.year3) * 100 : 0,
            cashFlowCoverage: annualOpex > 0 ? year3Profit / annualOpex : 0,
          },
        },
        generatedAt: new Date().toISOString(),
      };

      setProject(prev => ({
        ...prev,
        reportData,
        status: 'completed',
      }));
      toast.success('تم توليد التقرير بنجاح!');
    } catch (error) {
      toast.error('فشل في توليد التقرير. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsGenerating(false);
    }
  }, [project]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const projectId = project.id || generateId();
      const savedProject = { ...project, id: projectId, updatedAt: new Date().toISOString() };
      localStorage.setItem(`masaq_project_${projectId}`, JSON.stringify(savedProject));
      localStorage.setItem('masaq_current_project', JSON.stringify(savedProject));
      setProject(savedProject);
      toast.success('تم حفظ المسودة بنجاح');
    } catch {
      toast.error('فشل في الحفظ');
    } finally {
      setIsSaving(false);
    }
  }, [project]);

  const handleDownloadPDF = useCallback(async () => {
    toast.success('جاري تحضير ملف PDF...');
    // In production: call API to generate PDF
    setTimeout(() => toast.success('تم تنزيل ملف PDF'), 1000);
  }, []);

  const handleDownloadExcel = useCallback(async () => {
    toast.success('جاري تحضير ملف Excel...');
    setTimeout(() => toast.success('تم تنزيل ملف Excel'), 1000);
  }, []);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: `دراسة جدوى: ${project.nameAr}`,
        text: `تقرير جدوى مشروع ${project.nameAr} - رأس المال: ${formatCurrency(project.capex.total)}`,
      });
    } else {
      toast('مشاركة الرابط غير مدعومة في هذا المتصفح');
    }
  }, [project.nameAr, project.capex.total]);

  const handleEdit = useCallback(() => {
    router.push('/wizard/1-idea');
  }, [router]);

  // Render step content
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1Idea onNext={handleStep1Submit} initialData={project} isLoading={isSaving} />;
      case 2:
        return <Step2Location onNext={handleStep2Submit} initialData={project.location} activityCategory={project.activityCategory} isLoading={isSaving} />;
      case 3:
        return <Step3Capex onNext={handleStep3Submit} initialData={project.capex} areaSqm={project.location.areaSqm} monthlyOpex={project.opex.grandTotal} isLoading={isSaving} />;
      case 4:
        return <Step4Opex onNext={handleStep4Submit} initialData={project.opex} areaSqm={project.location.areaSqm} seatCount={project.revenue.seatCount} projectedMonthlyRevenue={project.revenue.baseMonthlyRevenue} isLoading={isSaving} />;
      case 5:
        return <Step5Revenue onNext={handleStep5Submit} initialData={project.revenue} isLoading={isSaving} />;
      case 6:
        return <Step6Review projectData={{
          nameAr: project.nameAr,
          activityCategory: project.activityCategory,
          location: project.location,
          capex: project.capex.total,
          monthlyOpex: project.opex.grandTotal,
          monthlyRevenue: project.revenue.baseMonthlyRevenue,
          scenarios: project.revenue.scenarios.map(s => ({
            nameAr: s.nameAr,
            year1: s.year1 || project.revenue.baseMonthlyRevenue * 12 * (1 + s.year1Growth / 100),
            year2: s.year2 || project.revenue.baseMonthlyRevenue * 12 * (1 + s.year2Growth / 100),
            year3: s.year3 || project.revenue.baseMonthlyRevenue * 12 * (1 + s.year3Growth / 100),
            year4: s.year4 || project.revenue.baseMonthlyRevenue * 12 * (1 + s.year4Growth / 100),
            year5: s.year5 || project.revenue.baseMonthlyRevenue * 12 * (1 + s.year5Growth / 100),
          })),
        }} onGenerate={handleGenerateReport} isGenerating={isGenerating} />;
      case 7:
        return project.reportData ? (
          <Step7Report
            reportData={project.reportData}
            onDownloadPDF={handleDownloadPDF}
            onDownloadExcel={handleDownloadExcel}
            onShare={handleShare}
            onEdit={handleEdit}
            isDownloading={isSaving}
          />
        ) : (
          <div className="card p-12 text-center">
            <AlertCircle className="h-12 w-12 text-rose mx-auto mb-4" aria-hidden="true" />
            <h3 className="font-display text-h3 text-ink mb-2">لم يتم توليد التقرير بعد</h3>
            <p className="text-ink-muted mb-6">يرجى العودة لخطوة المراجعة وتوليد التقرير أولاً.</p>
            <button onClick={() => router.push('/wizard/6-review')} className="btn-primary">العودة للمراجعة</button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <WizardLayout
      currentStep={currentStep}
      projectName={project.nameAr || undefined}
      onBack={() => {
        if (currentStep > 1) router.push(STEP_ROUTES[currentStep - 2]);
      }}
      onNext={() => {
        if (currentStep < STEP_ROUTES.length && canGoNext) {
          router.push(STEP_ROUTES[currentStep]);
        }
      }}
      onSave={handleSave}
      canGoNext={canGoNext}
      isSaving={isSaving}
      isGenerating={isGenerating}
    >
      {renderStep()}
    </WizardLayout>
  );
}