import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { SiteNavigationControls } from '@/components/site-navigation-controls';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'CV Tutorial 02 — Camera Models, Filters & Event Cameras',
  description: 'Interactive Computer Vision Tutorial 02 lab for camera models, filtering, and event-based cameras.',
  icons: { icon: `${process.env.LABS_BASE_PATH ?? ''}/favicon.svg`, shortcut: `${process.env.LABS_BASE_PATH ?? ''}/favicon.ico` },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <SiteNavigationControls />
      </body>
    </html>
  );
}
