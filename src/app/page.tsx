// src/app/page.tsx
import Link from 'next/link';
import { Coffee, Calculator, FileText, CheckCircle, ArrowRight, MapPin, Building2, Users, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <header className="border-b border-slate">
        <div className="section py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2" aria-label="مَسَاق - الرئيسية">
            <Coffee className="h-8 w-8 text-teal" aria-hidden="true" />
            <span className="font-display text-h3 text-ink">مَسَاق</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login" className="btn-ghost text-body-sm">تسجيل دخول</Link>
            <Link href="/wizard" className="btn-primary">إنشاء دراسة جديدة</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="py-20 sm:py-30 lg:py-22" aria-labelledby="hero-title">
          <div className="section max-w-4xl mx-auto text-center">
            <h1 id="hero-title" className="font-display text-display text-ink text-balance mb-6">
              دراسة جدوى ذكية لمشروعك في عُمان
            </h1>
            <p className="text-h3 text-ink-muted mb-10 max-w-2xl mx-auto text-balance">
              من الفكرة إلى التقرير البنكي في ١٥ دقيقة. بيانات حقيقية للإيجارات، التراخيص، الأجور، والتكاليف التشغيلية في كل محافظة وولاية.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link href="/wizard" className="btn-primary w-full sm:w-auto">
                <Calculator className="h-5 w-5" aria-hidden="true" />
                ابدأ دراسة جديدة
              </Link>
              <Link href="/sample-report" className="btn-outline w-full sm:w-auto">
                <FileText className="h-5 w-5" aria-hidden="true" />
                شاهد نموذج تقرير
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-8 text-body-sm text-ink-muted">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald" aria-hidden="true" />
                <span>٤٧ دراسة مُنجزة هذا الشهر</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal" aria-hidden="true" />
                <span>١٢٫٣م ر.ع متوسط رأس المال</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-sand" aria-labelledby="features-title">
          <div className="section">
            <h2 id="features-title" className="font-display text-h1 text-center mb-16">لماذا مَسَاق؟</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: MapPin,
                  title: 'محرك إيجارات حي',
                  desc: 'أسعار إيجارات حقيقية من ١٢٠٠+ عقد في مسقط، صحار، صلالة، الداخلية، وباقي المحافظات. محدث شهرياً.',
                },
                {
                  icon: Building2,
                  title: 'تراخيص ورسوم حكومية',
                  desc: 'رسوم السجل التجاري، البلدية، الدفاع المدني، البيئة، البطاقة الصحية - محدثة بقرارات وزارة التجارة والصناعة.',
                },
                {
                  icon: Users,
                  title: 'أجور وتعمين واقعي',
                  desc: 'أجر متوسط لكل دور حسب مسوح وزارة العمل، مع نسب التعمين الإلزامية لكل نشاط وحجم منشأة.',
                },
                {
                  icon: TrendingUp,
                  title: 'سيناريوهات مالية ٣-٥ سنوات',
                  desc: 'محافظ، متوسط، متفائل. نقطة تعادل، فترة استرداد، ROI، IRR، تدفقات نقدية مخصومة.',
                },
                {
                  icon: FileText,
                  title: 'تقرير بنكي جاهز',
                  desc: 'PDF مصمم باحترافية + Excel قابل للتعديل. ملخص تنفيذي، دراسة سوقية، فنية، مالية، SWOT.',
                },
                {
                  icon: Coffee,
                  title: 'مخصص لنشاطك',
                  desc: 'كافيه، مطعم، صالون، متجر، مطبخ سحابي، تجارة عامة - كل نشاط ببياناته ومعادلاته الخاصة.',
                },
              ].map((feature, i) => (
                <article key={i} className="card-hover p-6 group">
                  <div className="mb-4">
                    <feature.icon className="h-10 w-10 text-teal group-hover:text-teal-dark transition-colors" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-h3 mb-2 text-ink">{feature.title}</h3>
                  <p className="text-body text-ink-muted">{feature.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20" aria-labelledby="process-title">
          <div className="section max-w-5xl">
            <h2 id="process-title" className="font-display text-h1 text-center mb-16">كيف تعمل؟</h2>
            <div className="relative">
              <div className="hidden lg:block absolute left-1/2 top-14 -translate-x-1/2 h-[calc(100%-3.5rem)] w-px bg-slate" aria-hidden="true" />
              <div className="space-y-12">
                {[
                  { step: '٠١', title: 'فكرة المشروع', desc: 'أدخل اسم المشروع، نوع النشاط، الوصف، والقيمة المضافة.' },
                  { step: '٠٢', title: 'الموقع والإيجار', desc: 'اختر المحافظة، الولاية، الحي. محرك الإيجار يحسب التكلفة فوراً.' },
                  { step: '٠٣', title: 'التكاليف الرأسمالية', desc: 'ديكورات، معدات، أثاث، تراخيص، مخزون افتتاحي، رأس مال عامل.' },
                  { step: '٠٤', title: 'التكاليف التشغيلية', desc: 'إيجار، رواتب بتعمين، فواتير، تكلفة بضاعة، تسويق، صيانة.' },
                  { step: '٠٥', title: 'نموذج الإيرادات', desc: 'متوسط الفاتورة، العملاء اليوميين، سيناريوهات نمو ٣-٥ سنوات.' },
                  { step: '٠٦', title: 'تحليل ذكي وتقرير', desc: 'SWOT بالذكاء الاصطناعي، مؤشرات مالية، تصدير PDF/Excel.' },
                ].map((item, i) => (
                  <div key={i} className="relative flex gap-6 lg:gap-10">
                    <div className="relative z-10 flex-shrink-0 w-14 text-center">
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-teal text-white font-display text-xl font-bold">
                        {item.step}
                      </div>
                    </div>
                    <div className="flex-1 pt-2 lg:pl-4">
                      <h3 className="font-display text-h3 text-ink">{item.title}</h3>
                      <p className="mt-1 text-body text-ink-muted">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-teal bg-[linear-gradient(135deg,#0D9488_0%,#0F766E_100%)]" aria-labelledby="cta-title">
          <div className="section max-w-3xl text-center">
            <h2 id="cta-title" className="font-display text-h1 text-white mb-6">جاهز لبدء دراسة جدوى مشروعك؟</h2>
            <p className="text-lg text-teal-100 mb-8">لا حاجة لخبير مالي. أدخل بياناتك ودع المحرك يحسب الباقي.</p>
            <Link href="/wizard" className="btn bg-white text-teal hover:bg-teal-50 focus-visible:ring-white px-8 py-4 text-lg">
              ابدأ الآن مجاناً
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-slate-300 py-12" role="contentinfo">
        <div className="section grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Coffee className="h-8 w-8 text-teal" aria-hidden="true" />
              <span className="font-display text-h3 text-white">مَسَاق</span>
            </div>
            <p className="text-body-sm">دراسة جدوى ذكية للمشاريع الناشئة في سلطنة عُمان. بيانات حقيقية، تقارير بنكية، قرارات استثمارية واثقة.</p>
          </div>
          <nav aria-label="روابط سريعة">
            <h4 className="font-medium text-white mb-4">روابط سريعة</h4>
            <ul className="space-y-2 text-body-sm">
              <li><Link href="/wizard" className="hover:text-teal transition-colors">إنشاء دراسة</Link></li>
              <li><Link href="/sample-report" className="hover:text-teal transition-colors">نموذج تقرير</Link></li>
              <li><Link href="/pricing" className="hover:text-teal transition-colors">الأسعار</Link></li>
              <li><Link href="/about" className="hover:text-teal transition-colors">من نحن</Link></li>
            </ul>
          </nav>
          <nav aria-label="دعم">
            <h4 className="font-medium text-white mb-4">دعم</h4>
            <ul className="space-y-2 text-body-sm">
              <li><Link href="/help" className="hover:text-teal transition-colors">مركز المساعدة</Link></li>
              <li><Link href="/faq" className="hover:text-teal transition-colors">الأسئلة الشائعة</Link></li>
              <li><Link href="/contact" className="hover:text-teal transition-colors">تواصل معنا</Link></li>
              <li><Link href="/api-docs" className="hover:text-teal transition-colors">التوثيق التقني</Link></li>
            </ul>
          </nav>
          <nav aria-label="قانوني">
            <h4 className="font-medium text-white mb-4">قانوني</h4>
            <ul className="space-y-2 text-body-sm">
              <li><Link href="/privacy" className="hover:text-teal transition-colors">سياسة الخصوصية</Link></li>
              <li><Link href="/terms" className="hover:text-teal transition-colors">شروط الاستخدام</Link></li>
              <li><Link href="/cookies" className="hover:text-teal transition-colors">ملفات تعريف الارتباط</Link></li>
            </ul>
          </nav>
        </div>
        <div className="section mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-body-sm">
          <p>© ٢٠٢٤ مَسَاق. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <a href="https://twitter.com" target="_blank" rel="noopener" className="hover:text-teal transition-colors" aria-label="تويتر">𝕏</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener" className="hover:text-teal transition-colors" aria-label="لينكد إن">in</a>
            <a href="https://github.com" target="_blank" rel="noopener" className="hover:text-teal transition-colors" aria-label="جيت هب">⌘</a>
          </div>
        </div>
      </footer>
    </div>
  );
}