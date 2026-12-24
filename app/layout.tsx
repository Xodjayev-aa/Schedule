import type { Metadata, Viewport } from 'next';
import './globals.css';

const title = 'QuestLine — make progress, earn your next level';
const description = 'A playful daily planner with XP, streaks, and rewards.';
const siteUrl = 'https://questline-org.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: 'QuestLine',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    title,
    description,
    siteName: 'QuestLine',
    url: siteUrl,
    images: [{ url: '/icons/og-1200.png', width: 1200, height: 630, alt: 'QuestLine planner with XP, streaks, and rewards' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/icons/og-1200.png'],
  },
  appleWebApp: { capable: true, title: 'QuestLine', statusBarStyle: 'default' },
};
export const viewport: Viewport = { themeColor: '#6853ae' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
