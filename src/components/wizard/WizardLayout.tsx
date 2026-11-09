// src/components/wizard/WizardLayout.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Coffee, ChevronLeft, ChevronRight, Save, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, href: '/wizard/1-idea', label: 'فكرة', shortLabel: 'فكرة' },
  { id: 2, href: '/wizard/2-location', label: 'موقع', shortLabel: 'موقع' },
  { id: 3, href: '/wizard/3-capex', label: 'تكاليف', shortLabel: 'تكاليف' },
  { id: 4, href: '/wizard/4-opex', label: 'مالية', shortLabel: 'مالية' },
  { id: 5, href: '/wizard/5-revenue', label: 'إيرادات', shortLabel: 'إيرادات' },
  { id: 6, href: '/wizard/6-review', label: 'مراجعة', shortLabel: 'مراجعة' },
  { id: 7, href: '/wizard/7-report', label: 'تقرير', shortLabel: 'تقرير' },
] as const;

type Step = (typeof STEPS)[number];

interface WizardLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  onBack?: () => void;
  onNext?: () => Promise<void> | void;
  onSave?: () => Promise<void> | void;
  canGoNext?: boolean;
  isSaving?: boolean;
  isGenerating?: boolean;
  projectName?: string;
}

export function WizardLayout({
  children,
  currentStep,
  onBack,
  onNext,
  onSave,
  canGoNext = true,
  isSaving = false,
  isGenerating = false,
  projectName,
}: WizardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileStepperOpen, setMobileStepperOpen] = useState(false);

  const handleStepClick = (step: Step) => {
    if (step.id <= currentStep || step.id === currentStep + 1) {
      router.push(step.href);
      setMobileStepperOpen(false);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (currentStep > 1) {
      router.push(STEPS[currentStep - 2].href);
    }
  };

  const handleNext = async () => {
    if (!canGoNext) return;
    if (onNext) {
      await onNext();
    } else if (currentStep < STEPS.length) {
      router.push(STEPS[currentStep].href);
    }
  };

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-paper flex flex-col" dir="rtl">
      {/* Top Bar */}
      <header className="border-b border-slate bg-paper/95 backdrop-blur sticky top-0 z-40 no-print">
        <div className="section py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" aria-label="مَسَاق - الرئيسية">
            <Coffee className="h-7 w-7 text-teal" aria-hidden="true" />
            <span className="font-display text-h3 text-ink hidden sm:block">مَسَاق</span>
          </Link>

          {/* Desktop Stepper */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto pb-1 px-1" aria-label="خطوات الدراسة" role="navigation">
            {STEPS.map((step, index) => {
              const isActive = step.id === currentStep;
              const isComplete = step.id < currentStep;
              const isClickable = step.id <= currentStep + 1;

              return (
                <button
                  key={step.id}
                  onClick={() => handleStepClick(step)}
                  disabled={!isClickable}
                  className={cn(
                    'stepper-step flex-shrink-0 px-3',
                    isActive && 'stepper-step-active',
                    isComplete && 'stepper-step-complete',
                    !isClickable && 'opacity-40 cursor-not-allowed'
                  )}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`الخطوة ${step.id}: ${step.label}`}
                >
                  <div className="stepper-circle" aria-hidden="true">
                    {isComplete ? null : step.id}
                  </div>
                  <span className="text-xs font-medium mt-1 whitespace-nowrap text-ink-muted">
                    {step.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {onSave && (
              <button
                onClick={onSave}
                disabled={isSaving}
                className="btn-secondary text-body-sm"
                aria-label="حفظ المسودة"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">حفظ</span>
              </button>
            )}
            {projectName && (
              <span className="text-body-sm text-ink-muted hidden sm:block max-w-[200px] truncate">
                {projectName}
              </span>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileStepperOpen(!mobileStepperOpen)}
            className="lg:hidden btn-ghost p-2"
            aria-label={mobileStepperOpen ? 'إغلاق الخطوات' : 'فتح الخطوات'}
            aria-expanded={mobileStepperOpen}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Progress Bar */}
        <div className="lg:hidden px-4 py-3 border-b border-slate">
          <div className="flex items-center justify-between text-xs text-ink-muted mb-2">
            <span>الخطوة {currentStep} من {STEPS.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-slate rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full bg-teal transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Mobile Stepper Drawer */}
      {mobileStepperOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setMobileStepperOpen(false)} aria-hidden="true" />
      )}
      {mobileStepperOpen && (
        <aside className="lg:hidden fixed right-0 top-0 bottom-0 w-full max-w-sm bg-paper z-50 shadow-elevated p-6 overflow-y-auto" role="dialog" aria-label="خطوات الدراسة">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-h3 text-ink">خطوات الدراسة</h2>
            <button onClick={() => setMobileStepperOpen(false)} className="btn-ghost p-2" aria-label="إغلاق">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="space-y-3">
            {STEPS.map((step, index) => {
              const isActive = step.id === currentStep;
              const isComplete = step.id < currentStep;
              const isClickable = step.id <= currentStep + 1;

              return (
                <button
                  key={step.id}
                  onClick={() => handleStepClick(step)}
                  disabled={!isClickable}
                  className={cn(
                    'w-full text-right p-4 rounded-xl transition-colors',
                    isActive && 'bg-teal-bg border border-teal',
                    isComplete && 'bg-emerald/5 border border-emerald',
                    !isClickable && 'opacity-40 cursor-not-allowed',
                    (!isActive && !isComplete && isClickable) && 'hover:bg-sand'
                  )}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-medium',
                      isActive ? 'border-teal bg-teal text-white' :
                      isComplete ? 'border-emerald bg-emerald text-white' :
                      'border-slate bg-paper text-ink-muted'
                    )} aria-hidden="true">
                      {isComplete ? '✓' : step.id}
                    </div>
                    <span className="font-medium text-body">{step.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1" role="main">
        <div className="section py-6 lg:py-8">
          <div className="grid lg:grid-cols-[280px_1fr] gap-8">
            {/* Desktop Sidebar Stepper */}
            <aside className="hidden lg:block sticky top-24 self-start" aria-label="تقدم الخطوات">
              <nav className="space-y-3" role="navigation">
                {STEPS.map((step, index) => {
                  const isActive = step.id === currentStep;
                  const isComplete = step.id < currentStep;
                  const isClickable = step.id <= currentStep + 1;

                  return (
                    <button
                      key={step.id}
                      onClick={() => handleStepClick(step)}
                      disabled={!isClickable}
                      className={cn(
                        'w-full text-right p-4 rounded-xl transition-all duration-200',
                        isActive && 'bg-teal-bg border-2 border-teal shadow-sm',
                        isComplete && 'bg-emerald/5 border border-emerald',
                        !isClickable && 'opacity-40 cursor-not-allowed',
                        (!isActive && !isComplete && isClickable) && 'hover:bg-sand hover:border-slate'
                      )}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-medium',
                          isActive ? 'border-teal bg-teal text-white' :
                          isComplete ? 'border-emerald bg-emerald text-white' :
                          'border-slate bg-paper text-ink-muted'
                        )} aria-hidden="true">
                          {isComplete ? '✓' : step.id}
                        </div>
                        <span className="font-medium text-body">{step.label}</span>
                      </div>
                    </button>
                  );
                })}
              </nav>

              {projectName && (
                <div className="mt-8 p-4 bg-sand rounded-xl border border-slate">
                  <p className="text-xs text-ink-muted mb-1">المشروع الحالي</p>
                  <p className="font-medium text-body text-ink truncate">{projectName}</p>
                </div>
              )}
            </aside>

            {/* Content Area */}
            <div className="min-w-0">
              <div className="animate-fade-in">
                {children}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <footer className="lg:hidden border-t border-slate bg-paper/95 backdrop-blur sticky bottom-0 z-40 no-print">
        <div className="section py-3">
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className="btn-secondary col-span-1"
              aria-label="الخطوة السابقة"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
              <span>رجوع</span>
            </button>
            {onSave && (
              <button
                onClick={onSave}
                disabled={isSaving}
                className="btn-outline col-span-1"
                aria-label="حفظ المسودة"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>حفظ</span>
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canGoNext || isGenerating}
              className={cn(
                'btn-primary col-span-1',
                currentStep === STEPS.length && 'btn-copper'
              )}
              aria-label={currentStep === STEPS.length ? 'توليد التقرير' : 'الخطوة التالية'}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>جاري التوليد...</span>
                </>
              ) : currentStep === STEPS.length ? (
                <>
                  <FileText className="h-5 w-5" aria-hidden="true" />
                  <span>توليد التقرير</span>
                </>
              ) : (
                <>
                  <span>التالي</span>
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}