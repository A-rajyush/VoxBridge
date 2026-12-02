import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Public_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'VoxBridge Frontline — Multilingual Code-Switch Intent Roadmap & Studio',
  description:
    'Enterprise architectural roadmap, code-switching intent recognition sandbox, and business process mapping platform for frontline teams across Tier-2 and Tier-3 multilingual markets.',
  openGraph: {
    title: 'VoxBridge Frontline — Multilingual Code-Switch Intent Roadmap & Studio',
    description:
      'Enterprise architectural roadmap, code-switching intent recognition sandbox, and business process mapping platform for frontline teams across Tier-2 and Tier-3 multilingual markets.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VoxBridge Frontline — Multilingual Code-Switch Intent Roadmap & Studio',
    description:
      'Enterprise architectural roadmap, code-switching intent recognition sandbox, and business process mapping platform for frontline teams across Tier-2 and Tier-3 multilingual markets.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${publicSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white"
        style={{ fontFamily: 'var(--font-sans), sans-serif' }}
      >
        {children}
      </body>
    </html>
  );
}
