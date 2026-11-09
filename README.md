# مَسَاق (Masaq) - منصة دراسة جدوى ذكية للمشاريع الناشئة في عُمان

منصة تفاعلية شاملة تمكن رواد الأعمال في سلطنة عُمان من إعداد دراسات جدوى استثمارية مهنية وبنكية الجاهزية في ١٥ دقيقة، مع بيانات حقيقية للإيجارات، التراخيص، الأجور، والتكاليف التشغيلية في كل محافظة وولاية.

**مَسَاق** — اسم عربي أصيل يعني "المسار" أو "الطريق المستقيم"، يعكس رسالة المنصة: توجيه رواد الأعمال على المسار الصحيح من الفكرة إلى المشروع الناجح.

## ✨ المميزات الرئيسية

### 🎯 رحلة مستخدم موجهة (Wizard)
- **٧ خطوات سلسة**: من الفكرة → الموقع → التكاليف → المالية → الإيرادات → المراجعة → التقرير
- **حفظ تلقائي**: المسودات تحفظ محلياً وتستكمل في أي وقت
- **تحقق ذكي**: لا يمكن الانتقال للخطوة التالية إلا عند اكتمال البيانات المطلوبة

### 🏠 محرك إيجارات حي (Rent Engine)
- **بيانات حقيقية**: مبنية على ١٢٠٠+ عقد إيجار مسجل في عُمان (مسقط، صحار، صلالة، الداخلية، ظفار، البريمي، مسندم، الوسطى، الظاهرة)
- **تغطية شاملة**: محل تجاري، وحدة في مول، كشك، مساحة مشتركة
- **تقدير ذكي**: متوسط، نطاق (P25-P75)، عدد العينات، مستوى الثقة، مصدر البيانات وتاريخ التحديث

### 📊 دراسة جدوى شاملة
| المحور | المحتوى |
|----------|---------|
| **الملخص التنفيذي** | فكرة المشروع، USP، المؤشرات المالية السريعة، التوصية |
| **الدراسة السوقية** | SWOT، تحليل المنافسين، السوق المستهدف، خطة التسويق |
| **الدراسة الفنية** | المعدات، الهيكل التنظيمي، الموردون، متطلبات الموقع |
| **الدراسة المالية** | CapEx مفصل، OpEx مفصل، توقعات ٥ سنوات (٣ سيناريوهات)، NPV، IRR، فترة استرداد، نقطة تعادل |

### 🤖 تحليل بالذكاء الاصطناعي
- تحليل SWOT ديناميكي مبني على بيانات المشروع
- تقييم مخاطر مصنف (مالية، تشغيلية، تنظيمية)
- مؤشرات إنذار مبكر للمراقبة الأسبوعية
- توصيات قابلة للتنفيذ

### 📄 تصدير احترافي
- **PDF**: تقرير بنكي جاهز (صفحة غلاف، فهرس، أقسام مرقمة، جداول منسقة)
- **Excel**: ملف قابل للتعديل مع ٨ أوراق عمل (CapEx، OpEx، التوقعات، KPIs، الافتراضات، إلخ)

## 🛠 التقنيات المستخدمة

| الطبقة | التقنيات |
|----------|----------|
| **Frontend** | Next.js 14 (App Router)، React 18، TypeScript، Tailwind CSS |
| **State** | Zustand (Global)، React Hook Form + Zod (Forms) |
| **Backend** | Next.js API Routes، Prisma ORM |
| **Database** | PostgreSQL (Supabase/Neon/محلي) |
| **AI** | OpenAI GPT-4o / Google Gemini 1.5 Pro (قابلة للتبديل) |
| **Export** | jsPDF + autoTable (PDF)، SheetJS/xlsx (Excel) |
| **Maps** | MapLibre GL + OpenStreetMap |
| **Charts** | Recharts / Chart.js (في التقارير) |
| **Auth** | NextAuth.js (مخطط) |

## 🎨 نظام التصميم (Design System)

### لوحة الألوان (مستوحاة من عُمان)
```css
/* الألوان الأساسية */
--ink: #0F172A;           /* نص أساسي - أزرق عميق */
--ink-muted: #475569;     /* نص ثانوي */
--paper: #FEFEFE;         /* خلفية الصفحات، بطاقات */
--sand: #F5F0E8;          /* خلفيات أقسام، دفء رملي */
--teal: #0D9488;          /* إجراءات رئيسية، ثقة - بحر عُمان */
--copper: #B45309;        /* تنبيهات، مؤشرات حرجة - خنجر/لبان */
--slate: #E2E8F0;         /* حدود، فواصل */
--emerald: #059669;       /* إشارات موجبة (ربح، نمو) */
--rose: #DC2626;          /* إشارات سالبة (خسارة، خطر) */
```

### الطباعة (Typography)
| الدور | الخط | الأوزان |
|-------|------|--------|
| **العناوين (Display)** | Cormorant Garamond | 400, 600, 700 |
| **النصوص/الواجهة (Body/UI)** | DM Sans | 400, 500, 600, 700 |
| **الأرقام/الجداول** | JetBrains Mono | 400, 500 |
| **العربية** | Noto Sans Arabic | 400, 500, 600, 700 |

### المبادئ التصميمية
1. **صداقة الآلة الحاسبة** - كل رقم يعرض مصدره (إدخال، محرك بيانات، تقدير AI)
2. **الإفصاح التدريجي** - المعقد مخفي، الأساسيات واضحة
3. **تكافؤ ثنائي اللغة** - العربية ليست فكرة لاحقة (RTL، أرقام هندية اختيارية، خطوط عربية)
4. **جاهزية الطباعة** - المعاينة = تخطيط الطباعة (A4، فواصل صفحات، رؤوس جداول متكررة)
5. **اللون البحري للثقة** - الإجراءات الرئيسية باللون البحري (Teal)، النحاس للتحذيرات فقط
6. **لا بطاقات زخرفية** - البيانات في جداول، لا شبكة بطاقات موحدة
7. **حركة واحدة متناسقة** - انتقال الخطوة: تلاشي متقاطع ٢٠٠ملث، لا تأثيرات متتالية
8. **حالات فارغة كدليل** - "لا منافسون في هذا الحي - وسع النطاق أو أضف يدوياً"

## 🚀 البدء السريع

### المتطلبات
- Node.js 18+
- PostgreSQL 15+ (أو Supabase/Neon)
- npm/yarn/pnpm

### التثبيت

```bash
# استنساخ المستودع
git clone <repo-url>
cd masaq-feasibility

# تثبيت التبعيات
npm install

# إعداد متغيرات البيئة
cp .env.example .env
# عدل DATABASE_URL وأضف مفاتيح API للـ AI

# إعداد قاعدة البيانات
npm run db:push
npm run db:seed  # اختياري: بيانات أولية للمحافظات، الأنشطة، معايير الإيجار

# تشغيل خادم التطوير
npm run dev
```

### متغيرات البيئة (.env)
```env
# قاعدة البيانات
DATABASE_URL="postgresql://user:pass@localhost:5432/masaq?schema=public"

# الذكاء الاصطناعي (اختر واحداً)
OPENAI_API_KEY="sk-..."
GEMINI_API_KEY="..."

# الخرائط (اختياري)
MAPBOX_TOKEN="pk.eyJ1..."

# المصادقة (مستقبلي)
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
```

## 📁 هيكل المشروع

```
src/
├── app/
│   ├── api/
│   │   ├── rent-estimate/      # محرك الإيجارات
│   │   └── ai-analysis/        # تحليل AI
│   ├── wizard/                 # صفحات المعالج (7 خطوات)
│   │   ├── layout.tsx          # تخطيط المعالج مع Stepper
│   │   ├── page.tsx            # منطق التنسيق والحالة
│   │   ├── 1-idea/             # خطوة 1: الفكرة
│   │   ├── 2-location/         # خطوة 2: الموقع
│   │   ├── 3-capex/            # خطوة 3: التكاليف الرأسمالية
│   │   ├── 4-opex/             # خطوة 4: التكاليف التشغيلية
│   │   ├── 5-revenue/          # خطوة 5: نموذج الإيرادات
│   │   ├── 6-review/           # خطوة 6: المراجعة والتحليل
│   │   └── 7-report/           # خطوة 7: التقرير النهائي
│   ├── sample-report/          # صفحة نموذج التقرير
│   ├── globals.css             # الأنماط العامة + Design Tokens
│   ├── layout.tsx              # التخطيط الرئيسي + خطوط
│   └── page.tsx                # الصفحة الرئيسية
├── components/
│   └── wizard/                 # مكونات خطوات المعالج
├── lib/
│   ├── utils.ts                # دوال مساعدة (تنسيق، إلخ)
│   ├── export-pdf.ts           # توليد PDF
│   └── export-excel.ts         # توليد Excel
├── hooks/                      # React Hooks مخصصة
└── types/                      # تعريفات TypeScript

prisma/
└── schema.prisma               # مخطط قاعدة البيانات الكامل
```

## 🗄️ مخطط قاعدة البيانات (أبرز الجداول)

- **الجغرافيا**: `governorates`، `wilayats`، `neighborhoods`
- **الأنشطة**: `activity_categories`، `activity_subtypes`
- **الإيجارات**: `rent_samples` + `rent_estimates` (Materialized View)
- **التراخيص/الرسوم**: `license_fees`، `utility_rates`
- **سوق العمل**: `labor_wage_bands`، `omanization_rules`
- **المعدات/التشطيب**: `equipment_items`، `fitout_cost_benchmarks`
- **المشاريع**: `projects` + جداول فرعية لكل خطوة (location, capex, opex, salaries, revenue, scenarios)
- **التقارير**: `generated_reports`، `ai_analyses`

## 🔌 واجهات برمجة التطبيقات (API)

### POST `/api/rent-estimate`
```json
// Request
{
  "governorate": "MU",
  "wilayat": "MUT",
  "neighborhood": "KHU",
  "propertyType": "shop",
  "areaSqm": 85,
  "activityCategory": "CAFE"
}

// Response
{
  "monthlyRent": 1200,
  "rentPerSqm": 14,
  "p25": 960,
  "p75": 1500,
  "sampleCount": 45,
  "confidence": "high",
  "source": "عينة من 45 عقد إيجار مشابه في الخوير، مسقط (آخر 24 شهر)",
  "lastUpdated": "2024-01-15"
}
```

### POST `/api/ai-analysis`
```json
// Request
{
  "projectData": { ... },
  "analysisType": "swot", // أو "market_summary"، "risk_assessment"، "recommendations"، "full"
  "language": "ar"
}

// Response
{
  "analysis": "...نص التحليل بالعربية...",
  "modelUsed": "gpt-4o",
  "tokensUsed": 1247,
  "generatedAt": "2024-01-15T10:30:00Z"
}
```

## 📦 النشر (Deployment)

### Vercel (موصى به للـ Frontend)
```bash
npm run build
vercel deploy
```

### Docker (للإنتاج الكامل)
```dockerfile
# Dockerfile متضمن في المستودع
docker build -t masaq .
docker run -p 3000:3000 --env-file .env masaq
```

### قاعدة البيانات
- **تطوير**: PostgreSQL محلي أو Supabase (Free tier)
- **إنتاج**: Neon، Supabase، RDS، أو Cloud SQL مع Connection Pooling

## 🧪 الاختبارات

```bash
# اختبارات الوحدة
npm run test

# اختبارات التكامل (API)
npm run test:api

# اختبارات E2E (Playwright)
npm run test:e2e
```

## 🤝 المساهمة

1. Fork المستودع
2. أنشئ فرع للميزة (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للفرع (`git push origin feature/amazing-feature`)
5. افتح Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

## 🙏 شكر وتقدير

- **خطوط Google Fonts**: Cormorant Garamond، DM Sans، JetBrains Mono، Noto Sans Arabic
- **أيقونات Lucide**: مكتبة أيقونات نظيفة وقابلة للتخصيص
- **Tailwind CSS**: إطار عمل CSS أولاً للأدوات (Utility-first)
- **Prisma**: ORM حديث لـ TypeScript
- **مجتمع Next.js**: لتوثيق ممتاز وأمثلة

## 📞 التواصل

- **الموقع**: https://masaq.om
- **البريد**: hello@masaq.om
- **تويتر**: @masaq_om
- **لينكد إن**: linkedin.com/company/masaq-om

---

**مَسَاق** — من الفكرة إلى التقرير البنكي في ١٥ دقيقة. 🇴🇲