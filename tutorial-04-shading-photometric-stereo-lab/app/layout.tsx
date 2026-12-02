import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { SiteNavigationControls } from '@/components/site-navigation-controls';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CV Tutorial 04 — Shading & Photometric Stereo Lab',
  description: 'Interactive Computer Vision Tutorial 04 lab from the University of Bern Computer Vision Group.',
  icons: { icon: `${process.env.LABS_BASE_PATH ?? ''}/favicon.svg` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}<SiteNavigationControls /></body></html>;
}
