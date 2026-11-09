// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { cormorant, dmSans, jetbrainsMono, notoArabic } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'مَسَاق | دراسة جدوى ذكية لمشروعك في عُمان',
  description: 'منصة دراسة جدوى تفاعلية للمشاريع الناشئة في سلطنة عُمان. احصل على تقرير بنكي جاهز في 15 دقيقة مع بيانات حقيقية للإيجارات والتراخيص والتكاليف.',
  keywords: ['دراسة جدوى', 'مشاريع ناشئة', 'عُمان', 'كافيه', 'مطعم', 'صالون', 'متجر', 'ريادة أعمال', 'مَسَاق'],
  authors: [{ name: 'Masaq Platform' }],
  creator: 'Masaq Platform',
  publisher: 'Masaq Platform',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'ar_OM',
    url: 'https://masaq.om',
    title: 'مَسَاق | دراسة جدوى ذكية لمشروعك في عُمان',
    description: 'منصة دراسة جدوى تفاعلية للمشاريع الناشئة في سلطنة عُمان',
    siteName: 'مَسَاق',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'مَسَاق | دراسة جدوى ذكية',
    description: 'احصل على دراسة جدوى بنكية جاهزة لمشروعك في عُمان',
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F172A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={`${cormorant.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${notoArabic.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.mapbox.com" />
      </head>
      <body className="min-h-screen bg-paper font-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}