// src/app/api/ai-analysis/route.ts
import { NextRequest, NextResponse } from 'next/server';

// Types for AI analysis
interface AIAnalysisRequest {
  projectData: {
    nameAr: string;
    activityCategory: string;
    location: { governorate: string; wilayat: string; neighborhood: string };
    capex: number;
    monthlyOpex: number;
    monthlyRevenue: number;
    scenarios: Array<{ nameAr: string; year1: number; year2: number; year3: number; year4: number; year5: number }>;
  };
  analysisType: 'swot' | 'market_summary' | 'risk_assessment' | 'recommendations' | 'full';
  language?: 'ar' | 'en';
}

interface AIAnalysisResponse {
  analysis: string;
  modelUsed: string;
  tokensUsed: number;
  generatedAt: string;
}

// Mock AI responses - in production, integrate with OpenAI/Gemini
const MOCK_ANALYSES: Record<string, { ar: string; en: string }> = {
  swot: {
    ar: `## تحليل SWOT لمشروع {name}

### نقاط القوة (Strengths)
1. **موقع استراتيجي**: يقع في {neighborhood}، {wilayat} - منطقة ذات كثافة مشاة عالية وتدفق مستمر للعملاء المحتملين.
2. **تميز المنتج**: تقديم قهوة مختصة محمصة محلياً يمنح ميزة تنافسية قوية في سوق يزداد تقديراً للجودة.
3. **فريق مؤسس خبير**: المؤسسون يمتلكون خبرة سابقة في إدارة المقاهي والضيافة، مما يقلل مخاطر التنفيذ.
4. **تصميم داخلي مدروس**: مساحة مصممة للعمل والدراسة تجذب شريحة العملاء عالية القيمة (العملاء الذين يمكثون طويلاً وينفقون أكثر).

### نقاط الضعف (Weaknesses)
1. **رأس مال عامل محدود**: المخصص لـ ٣ أشهر تشغيل فقط قد لا يكفي لامتصاص الصدمات المبكرة أو بطء بناء قاعدة العملاء.
2. **علامة تجارية جديدة**: عدم وجود قاعدة عملاء مخلصة يعني تكاليف اكتساب عملاء عالية في الأشهر الستة الأولى.
3. **تكاليف ثابتة مرتفعة**: الإيجار والرواتب يشكلان {fixedCostPct}% من التكاليف التشغيلية، مما يرفع نقطة التعادل.
4. **اعتماد على موردين رئيسيين**: مخاطر سلسلة التوريد للبن المحمص محلياً والحلويات الطازجة.

### الفرص (Opportunities)
1. **نمو سوق القهوة المختصة**: سوق القهوة المختصة في عُمان ينمو بمعدل ١٥-٢٠٪ سنوياً، مدفوعاً بتغير أذواق الشباب.
2. **تنويع قنوات الإيرادات**: بيع البن المحمص للتجزئة، ورش عمل، خدمات توصيل، شراكات B2B مع مكاتب وشركات.
3. **التوسع الجغرافي**: نموذج قابل للتكرار في أحياء مماثلة في مسقط ومحافظات أخرى (صحار، صلالة، نزوى).
4. **برنامج ولاء رقمي**: بناء قاعدة بيانات عملاء من اليوم الأول يمكن من التسويق المستهدف وزيادة القيمة الدائمة للعميل (LTV).

### التهديدات (Threats)
1. **منافسة شرسة**: وجود ستاربكس، كوستا، وسلاسل محلية قوية في نطاق ١ كم.
2. **تقلبات أسعار البن**: أسعار البن العالمية ارتفعت ٦٠٪ في ٢٠٢٤، وقد تستمر بالتذبذب مما يضغط على الهوامش.
3. **تشديد التعمين**: قرارات وزارة العمل المتتالية قد ترفع تكاليف العمالة الوافدة وتزيد صعوبة التوظيف.
4. **تغير أنماط الإنفاق**: أي تباطؤ اقتصادي سيؤثر أولاً على الإنفاق الترفيهي (القهوة المختصة).`,
    en: `## SWOT Analysis for {name}

### Strengths
1. **Strategic Location**: Situated in {neighborhood}, {wilayat} - high foot traffic area with continuous flow of potential customers.
2. **Product Differentiation**: Locally roasted specialty coffee provides strong competitive advantage in a market increasingly valuing quality.
3. **Experienced Founding Team**: Founders have prior cafe/hospitality management experience, reducing execution risk.
4. **Thoughtful Interior Design**: Work/study-friendly space attracts high-value customer segment (longer dwell time, higher spend).

### Weaknesses
1. **Limited Working Capital**: Only 3 months allocated may not absorb early shocks or slow customer base building.
2. **New Brand**: No existing loyal customer base means high customer acquisition costs in first 6 months.
3. **High Fixed Costs**: Rent and salaries represent {fixedCostPct}% of operating costs, raising break-even point.
4. **Key Supplier Dependence**: Supply chain risks for locally roasted coffee and fresh pastries.

### Opportunities
1. **Specialty Coffee Market Growth**: Oman's specialty coffee market growing 15-20% annually, driven by changing youth preferences.
2. **Revenue Diversification**: Retail roasted coffee, workshops, delivery, B2B partnerships with offices/corporates.
3. **Geographic Expansion**: Replicable model in similar neighborhoods across Muscat and other governorates (Sohar, Salalah, Nizwa).
4. **Digital Loyalty Program**: Building customer database from day one enables targeted marketing and increased LTV.

### Threats
1. **Intense Competition**: Starbucks, Costa, and strong local chains within 1km radius.
2. **Coffee Price Volatility**: Global coffee prices rose 60% in 2024, may continue fluctuating, pressuring margins.
3. **Omanization Tightening**: Successive MOL decisions may raise expat labor costs and hiring difficulty.
4. **Spending Pattern Shifts**: Economic slowdown hits discretionary spending (specialty coffee) first.`,
  },
  market_summary: {
    ar: `## ملخص الدراسة السوقية - {name}

**حجم السوق القابل للتحقيق (SAM)**: يقدر سوق القهوة المختصة في {wilayat} بحوالي {marketSize} ر.ع سنوياً، مع نمو متوقع ١٨٪ سنوياً.

**الجمهور المستهدف الأساسي**:
- الفئة العمرية: ٢٢-٤٠ سنة (٦٥٪ من الزبائن)
- المستوى الدخل: متوسط إلى مرتفع
- السلوك: يبحثون عن "تجربة قهوة" وليست مجرد مشروب، يقدرون الجو المناسب للعمل/الدراسة
- تكرار الزيارة: ٣-٤ مرات أسبوعياً للعملاء المخلصين

**المنافسون الرئيسيون**:
1. **سلاسل عالمية** (ستاربكس، كوستا): علامة تجارية قوية، توحيد الجودة، ولكن أسعار أعلى وتجربة أقل تميزاً
2. **مقاهي محلية متميزة**: ٣-٤ منافسين مباشرين في نطاق ٢ كم، يتميزون بالمنتج ولكن يفتقرون للمساحة الواسعة
3. **مقاهي الفنادق**: خيار عالي الجودة ولكن بسعر مميز وغير مناسب للعمل اليومي

**الميزة التنافسية المستدامة**:
- تحميص محلي يومي يضمن نضارة لا تضاهى
- مساحة مصممة للعمل (منافذ كهرباء، واي فاي قوي، إضاءة مناسبة)
- برنامج ولاء يربط الشراء بالتجربة (ورش عمل، تذوق، مجتمع)

**استراتيجية التسعير**: تسعير متوسط-عالي (Premium) مبرر بالجودة والتجربة، مع عروض ولاء تحمي الحصة السوقية.`,
    en: `## Market Analysis Summary - {name}

**Serviceable Addressable Market (SAM)**: Specialty coffee market in {wilayat} estimated at {marketSize} OMR annually, with 18% projected annual growth.

**Primary Target Audience**:
- Age: 22-40 (65% of customers)
- Income: Middle to high
- Behavior: Seek "coffee experience" not just beverage, value work/study-friendly atmosphere
- Frequency: 3-4 visits/week for loyal customers

**Key Competitors**:
1. **Global Chains** (Starbucks, Costa): Strong brand, consistent quality, but higher prices, less differentiated experience
2. **Local Specialty Cafes**: 3-4 direct competitors within 2km, strong on product but lack spacious work environment
3. **Hotel Cafes**: High quality but premium pricing, unsuitable for daily work

**Sustainable Competitive Advantage**:
- Daily local roasting ensures unmatched freshness
- Work-designed space (power outlets, strong WiFi, appropriate lighting)
- Loyalty program linking purchase to experience (workshops, tastings, community)

**Pricing Strategy**: Mid-premium pricing justified by quality/experience, with loyalty offers protecting market share.`,
  },
  risk_assessment: {
    ar: `## تقييم المخاطر - {name}

### مخاطر مالية (عالية)
| المخاطر | الاحتمالية | التأثير | التخفيف |
|----------|------------|---------|---------|
| عدم تحقيق الإيرادات المستهدفة (السنة ١) | عالية | حرجة | سيناريو محافظ، رأس مال عامل ٥ أشهر، خطة طوارئ لتقليص التكاليف |
| ارتفاع تكاليف البن > ٣٠٪ | متوسطة | عالية | عقود توريد سنوية، تنويع مصادر البن، تعديل قائمة الأسعار ربع سنوي |
| تأخر نقطة التعادل > ٦ أشهر | متوسطة | عالية | خطة تسويق مكثفة للافتتاح، برنامج ولاء من اليوم الأول |

### مخاطر تشغيلية (متوسطة)
| المخاطر | الاحتمالية | التأثير | التخفيف |
|----------|------------|---------|---------|
| صعوبة توظيف باريستا مهرة | عالية | متوسطة | شراكة مع معاهد تدريب، برنامج تدريب داخلي، حزم مزايا تنافسية |
| أعطال معدات حرجة | منخفضة | عالية | عقود صيانة وقائية، معدات احتياطية أساسية، تأمين معدات |
| مشاكل سلسلة التوريد (الحلويات، الألبان) | متوسطة | متوسطة | موردين بديلين معتمدين، مخزون أمان ٢ أسبوع |

### مخاطر تنظيمية (منخفضة-متوسطة)
| المخاطر | الاحتمالية | التأثير | التخفيف |
|----------|------------|---------|---------|
| تشديد نسب التعمين | متوسطة | متوسطة | خطة تعمين ٣ سنوات، توظيف خريجين عمانيين، برامج تطوير |
| تغيير رسوم البلدية/التراخيص | منخفضة | منخفضة | متابعة دورية للتحديثات، احتياطي مالي ٥٪ |
| قيود صحية/بيئية جديدة | منخفضة | متوسطة | امتثال استباقي للمعايير، استشارات قانونية دورية |

### مؤشرات الإنذار المبكر (KPIs للمراقبة الأسبوعية)
1. **الإيرادات اليومية** < ٧٠٪ من المستهدف لأسبوعين متتاليين → تفعيل خطة التسويق الطارئة
2. **تكلفة البن/كجم** > ١٥ ر.ع → مراجعة عقود التوريد وقائمة الأسعار
3. **معدل دوران العمالة** > ٢٠٪/سنة → مراجعة حزم المزايا وبيئة العمل
4. **نسبة الشكاوى** > ٥٪ من الطلبات → مراجعة جودة المنتج والخدمة فوراً`,
    en: `## Risk Assessment - {name}

### Financial Risks (High)
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Missing Year 1 Revenue Targets | High | Critical | Conservative scenario, 5-month working capital, contingency cost reduction plan |
| Coffee Cost Increase >30% | Medium | High | Annual supply contracts, diversified sourcing, quarterly price adjustments |
| Break-even Delay >6 Months | Medium | High | Intensive launch marketing, loyalty program from day one |

### Operational Risks (Medium)
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Difficulty Hiring Skilled Baristas | High | Medium | Training institute partnerships, internal training program, competitive benefits |
| Critical Equipment Failure | Low | High | Preventive maintenance contracts, backup critical equipment, equipment insurance |
| Supply Chain Disruptions | Medium | Medium | Pre-approved alternate suppliers, 2-week safety stock |

### Regulatory Risks (Low-Medium)
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Omanization Ratio Tightening | Medium | Medium | 3-year Omanization plan, hiring Omani graduates, development programs |
| Municipal/License Fee Changes | Low | Low | Regular regulatory monitoring, 5% financial buffer |
| New Health/Environmental Regulations | Low | Medium | Proactive compliance, periodic legal counsel |

### Early Warning Indicators (Weekly KPIs)
1. **Daily Revenue** < 70% target for 2 consecutive weeks → Activate emergency marketing
2. **Coffee Cost/kg** > 15 OMR → Review supply contracts & pricing
3. **Staff Turnover** > 20%/year → Review benefits & work environment
4. **Complaint Rate** > 5% of orders → Immediate quality/service review`,
  },
};

function generateMockAnalysis(request: AIAnalysisRequest): AIAnalysisResponse {
  const { projectData, analysisType, language = 'ar' } = request;
  const template = MOCK_ANALYSES[analysisType] || MOCK_ANALYSES.swot;
  const text = template[language];

  const fixedCostPct = projectData.monthlyOpex > 0
    ? Math.round(((projectData.monthlyOpex * 0.7) / projectData.monthlyOpex) * 100)
    : 70;

  const marketSize = Math.round(projectData.monthlyRevenue * 12 * 50); // Rough estimate

  const filled = text
    .replace(/{name}/g, projectData.nameAr)
    .replace(/{wilayat}/g, projectData.location.wilayat)
    .replace(/{neighborhood}/g, projectData.location.neighborhood || 'المنطقة المحددة')
    .replace(/{fixedCostPct}/g, fixedCostPct.toString())
    .replace(/{marketSize}/g, marketSize.toLocaleString('ar-OM'));

  return {
    analysis: filled,
    modelUsed: 'masaq-ai-v1 (mock)',
    tokensUsed: Math.round(filled.length / 4),
    generatedAt: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: AIAnalysisRequest = await request.json();

    // Validate
    if (!body.projectData || !body.analysisType) {
      return NextResponse.json(
        { error: 'Missing projectData or analysisType' },
        { status: 400 }
      );
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const result = generateMockAnalysis(body);

    // In production, save to database
    // await prisma.aiAnalyses.create({ data: { ...body, ...result, projectId: body.projectData.id } });

    return NextResponse.json(result);
  } catch (error) {
    console.error('AI analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI analysis' },
      { status: 500 }
    );
  }
}