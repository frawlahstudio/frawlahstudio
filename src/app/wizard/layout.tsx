// src/app/wizard/layout.tsx
import type { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';

export default function WizardRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper">
      {children}
      <Toaster position="bottom-right" toastOptions={{ className: 'toast-custom', duration: 4000 }} />
    </div>
  );
}